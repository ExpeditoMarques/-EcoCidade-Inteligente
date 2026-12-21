const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");

initializeApp();

exports.sendOccurrencePush = onDocumentCreated(
  { document: "notificacoes/{notificationId}", region: "us-central1", retry: true },
  async (event) => {
    const notification = event.data?.data();
    if (!notification?.destinatarioUid || !notification?.status) return;

    const db = getFirestore();
    const devices = await db.collection("pushTokens")
      .doc(notification.destinatarioUid)
      .collection("devices")
      .get();
    if (devices.empty) return;

    const docs = devices.docs.filter((doc) => typeof doc.data().token === "string" && doc.data().token.length > 40);
    if (!docs.length) return;
    const title = notification.titulo || "Atualização da sua ocorrência";
    const body = notification.mensagem || "A situação da sua ocorrência foi atualizada.";
    const link = "https://expeditomarques.github.io/-EcoCidade-Inteligente/";

    // FCM multicast accepts at most 500 registration tokens per request.
    for (let i = 0; i < docs.length; i += 500) {
      const chunk = docs.slice(i, i + 500);
      const response = await getMessaging().sendEachForMulticast({
        tokens: chunk.map((doc) => doc.data().token),
        notification: { title, body },
        webpush: {
          headers: { Urgency: "high" },
          notification: {
            title,
            body,
            icon: "https://expeditomarques.github.io/-EcoCidade-Inteligente/icon.svg",
            badge: "https://expeditomarques.github.io/-EcoCidade-Inteligente/icon.svg",
            tag: "ecocidade-" + (notification.ocorrenciaId || event.params.notificationId),
            renotify: true,
          },
          fcmOptions: { link },
        },
        data: {
          notificationId: event.params.notificationId,
          occurrenceId: String(notification.ocorrenciaId || ""),
          status: String(notification.status),
        },
      });

      const removals = [];
      response.responses.forEach((result, index) => {
        const code = result.error?.code || "";
        if (!result.success && (
          code.includes("registration-token-not-registered") ||
          code.includes("invalid-registration-token")
        )) removals.push(chunk[index].ref.delete());
      });
      if (removals.length) await Promise.all(removals);
    }
  }
);
