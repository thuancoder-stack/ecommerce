import React, { useContext, useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { AuthContext } from "../contexts/AuthProvider";
import {
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateProfile,
} from "firebase/auth";

const Profile = () => {
  const { user } = useContext(AuthContext);

  /* ================= PROFILE ================= */
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  /* ================= PASSWORD ================= */
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  /* ================= LOAD USER INFO ================= */
  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || "");
    setPhotoURL(user.photoURL || "");
  }, [user]);

  /* ================= SAVE PROFILE (FIREBASE AUTH) ================= */
  const saveProfile = async () => {
    if (!user) return;

    try {
      setSavingProfile(true);

      await updateProfile(user, {
        displayName,
        photoURL,
      });

      alert("✅ Profile updated successfully!");
      window.location.reload(); // refresh avatar everywhere
    } catch (err) {
      console.error("Update profile error:", err);
      alert("Update profile failed!");
    } finally {
      setSavingProfile(false);
    }
  };

  /* ================= CHANGE PASSWORD ================= */
  const handleChangePassword = async () => {
    if (!oldPass || !newPass || !confirmPass) {
      return alert("Please fill all password fields");
    }

    if (newPass !== confirmPass) {
      return alert("New passwords do not match");
    }

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        oldPass
      );

      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPass);

      alert("✅ Password updated successfully!");
      setOldPass("");
      setNewPass("");
      setConfirmPass("");
    } catch (err) {
      console.error(err);
      alert("❌ Old password is incorrect");
    }
  };

  return (
    <>
      <PageHeader title="My Profile" curPage="Profile" />

      <div className="container py-5">
        <div className="row">

          {/* ================= PROFILE INFO ================= */}
          <div className="col-lg-6">
            <h4>Profile Information</h4>

            <label>Name</label>
            <input
              className="form-control mb-3"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />

            <label>Email</label>
            <input
              className="form-control mb-3"
              value={user?.email}
              readOnly
            />

            <label>Avatar URL</label>
            <input
              className="form-control mb-3"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              placeholder="https://..."
            />

            {/* PREVIEW AVATAR */}
            {photoURL && (
              <img
                src={photoURL}
                alt="avatar"
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            )}

            <button
              className="lab-btn mt-3"
              onClick={saveProfile}
              disabled={savingProfile}
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </div>

          {/* ================= PASSWORD ================= */}
          <div className="col-lg-6">
            <h4>Change Password</h4>

            <input
              type="password"
              className="form-control mb-3"
              placeholder="Old password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
            />

            <input
              type="password"
              className="form-control mb-3"
              placeholder="New password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
            />

            <input
              type="password"
              className="form-control mb-3"
              placeholder="Confirm new password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
            />

            <button
              className="lab-btn bg-danger"
              onClick={handleChangePassword}
            >
              Update Password
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
