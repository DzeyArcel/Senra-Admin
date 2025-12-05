const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

const db = admin.firestore();

/************************************************************
   SENRA CLOUD FUNCTION v1.0
   WATCHES devices/{deviceId} FOR fallDetected = true
   → CREATES ALERT
   → UPDATES ACTIVITY LOG
   → RESETS fallDetected
*************************************************************/

exports.onFallDetected = functions.firestore
  .document("devices/{deviceId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const deviceId = context.params.deviceId;

    // Only trigger when fallDetected changes from false → true
    if (!before.fallDetected && after.fallDetected) {
      console.log("🚨 Fall detected on device:", deviceId);

      const caregiverId = after.paired_to;
      if (!caregiverId) {
        console.log("❌ No caregiver linked. Ignoring alert.");
        return;
      }

      const timestamp = admin.firestore.FieldValue.serverTimestamp();
      const lat = after.lat || null;
      const lng = after.lng || null;
      const locationText = after.location || "Unknown Location";

      const mapURL =
        lat && lng
          ? `https://www.google.com/maps?q=${lat},${lng}`
          : "";

      /***********************
       CREATE ALERT DOCUMENT
      ************************/
      const alertRef = await db.collection("alerts").add({
        caregiverId,
        deviceId,
        lat,
        lng,
        location: locationText,
        mapURL,
        delivered: false,
        timestamp: timestamp,
        fallType: "Fall Detected",
        handled: false,
      });

      console.log("✅ Alert created:", alertRef.id);

      /***********************
       CREATE ACTIVITY LOG
      ************************/
      await db
        .collection("caregivers")
        .doc(caregiverId)
        .collection("activity")
        .add({
          type: "fall",
          deviceId,
          timestamp: timestamp,
          lat,
          lng,
          mapURL,
          message: `Fall detected on device ${deviceId}`,
        });

      console.log("📝 Activity log written");

      /***********************
       RESET FALL FLAG
      ************************/
      await change.after.ref.update({
        fallDetected: false,
      });

      console.log("🔁 fallDetected reset to false");
    }
  });
