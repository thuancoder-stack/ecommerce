import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebase.config";

// ⚠ Chỉ chạy 1 lần để update DB
const FixOrders = () => {

  const fix = async () => {
    const usersSnap = await getDocs(collection(db, "users"));
    const ordersSnap = await getDocs(collection(db, "orders"));

    // Map UID -> Email
    const userMap = {};
    usersSnap.forEach((u) => {
      userMap[u.id] = u.data().email;
    });

    // Update từng order
    for (const ord of ordersSnap.docs) {
      const data = ord.data();

      const email = userMap[data.userId] || "unknown@example.com";

      await updateDoc(doc(db, "orders", ord.id), {
        userEmail: email,
      });

      console.log("Updated:", ord.id, email);
    }

    alert("✔ All orders updated with userEmail!");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Fix Old Orders</h2>
      <button onClick={fix}>Update All Orders</button>
    </div>
  );
};

export default FixOrders;
