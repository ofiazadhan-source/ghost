import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, updateDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDk3ZbOXuw3PEfJzdt8AI2ueJq5yksfekE",
  authDomain: "dhan-siomai-pos-fe1e5.firebaseapp.com",
  projectId: "dhan-siomai-pos-fe1e5",
  storageBucket: "dhan-siomai-pos-fe1e5.firebasestorage.app",
  messagingSenderId: "305932123173",
  appId: "1:305932123173:web:f27894a2d5e6e6ab8253cc"
};

const app = getApps().find(a => a.name === "license") || initializeApp(firebaseConfig, "license");
const db = getFirestore(app);
const ref = doc(db, "licenses", "gina_store");

async function checkLicense(){
  try{
    const snap = await getDoc(ref);
    if(!snap.exists()){
      await setDoc(ref, { expireDate: new Date("2026-12-26"), currentKey: "GINA2026BAYAD", usedKeys: [] });
      return location.reload();
    }

    const data = snap.data();
    const expireDate = data.expireDate.toDate ? data.expireDate.toDate() : new Date(data.expireDate);

    if(new Date() > expireDate){
      document.body.innerHTML = `
      <div style="min-height:100vh;background:#FFF8E1;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Segoe UI;box-sizing:border-box;">
        <div style="background:white;padding:30px;border-radius:20px;box-shadow:0 6px 20px rgba(0,0,0,0.2);max-width:380px;width:100%;border-top:6px solid #D32F2F;text-align:center;">
          <h1 style="color:#D32F2F;">🔒 LICENSE EXPIRED</h1>
          <p>ALING GINA STORE<br>GCash to Activate 558 per month<br>Name:Dante V<br>0905-273-3253</p>
          <input id="keyInput" placeholder="Enter License Key" style="width:100%;padding:12px;margin:15px 0;border:2px solid #FFCC80;border-radius:10px;text-align:center;box-sizing:border-box;">
          <button id="activateBtn" style="width:100%;padding:12px;background:#D32F2F;color:white;border:none;border-radius:10px;font-weight:bold;">ACTIVATE</button>
          <p id="msg" style="color:red;font-size:12px;"></p>
        </div>
      </div>`;

      document.getElementById("activateBtn").onclick = async () => {
        const key = document.getElementById("keyInput").value.trim();
        const msg = document.getElementById("msg");
        if(key === data.currentKey && !data.usedKeys?.includes(key)){
          const newExpire = new Date();
          newExpire.setFullYear(newExpire.getFullYear()+1);
          const newKey = "GINA" + Math.random().toString(36).substring(2,8).toUpperCase() + "2027";
          await updateDoc(ref, { expireDate: newExpire, currentKey: newKey, usedKeys: [...(data.usedKeys||[]), key] });
          alert("✅ Activated 1 Year!");
          location.reload();
        } else if(data.usedKeys?.includes(key)){
          msg.innerText = "❌ Nagamit na yang code!";
        } else {
          msg.innerText = "❌ Mali ang Key!";
        }
      };
      return;
    }

    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99999;text-align:center;padding:8px;font-weight:bold;background:#FFF8E1;font-family:Segoe UI;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,0.2);";
    document.body.prepend(bar);
    document.body.style.paddingTop = "40px";

    function tick(){
      const diff = expireDate - new Date();
      if(diff <= 0) return location.reload();
      const d = Math.floor(diff/86400000);
      const h = Math.floor(diff/3600000) % 24;
      const m = Math.floor(diff/60000) % 60;
      const s = Math.floor(diff/1000) % 60;
      bar.style.color = d <= 7 ? "red" : "green";
      bar.innerText = `License: ${d} days ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} left`;
    }
    tick();
    setInterval(tick, 1000);

  }catch(e){
    console.log("License check failed", e);
  }
}
checkLicense();
