import React, { useState } from 'react';

// ⚠️ อย่าลืมเปลี่ยนเป็น URL AWS API ของคุณตอนนำขึ้นระบบจริง
const API_BASE_URL = 'https://dgnup46aue.execute-api.ap-southeast-7.amazonaws.com/dev/api/v1'; 

export default function App() {
  const [ropNumber, setRopNumber] = useState('');
  const [pin, setPin] = useState(''); 
  
  // States สำหรับควบคุมหน้าจอ
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // States สำหรับเก็บข้อมูลที่ API ตอบกลับมา
  const [member, setMember] = useState(null);
  const [qualification, setQualification] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!ropNumber || !pin) {
      setErrorMsg('กรุณากรอก ROP Number และ PIN ให้ครบถ้วน');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ropNumber, pin })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // เก็บ Token ไว้ในระบบ (SessionStorage)
        sessionStorage.setItem('rtg_token', result.data.token);
        
        // เซ็ตข้อมูลเพื่อเปลี่ยนหน้าจอ
        setMember(result.data.member);
        setQualification(result.data.qualification);
        setIsLoggedIn(true);
      } else {
        setErrorMsg(result.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg('ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/payment/checkout`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('rtg_token')}`
        },
        body: JSON.stringify({ ropNumber: member.ropNumber })
      });

      const result = await response.json();
      if (response.ok && result.success && result.data.redirectUrl) {
        window.location.href = result.data.redirectUrl; // เด้งไปหน้า 2C2P
      } else {
        alert("เกิดข้อผิดพลาด: " + (result.message || "ไม่สามารถสร้าง URL ได้"));
      }
    } catch (error) {
      alert("ไม่สามารถเชื่อมต่อระบบชำระเงินได้");
    }
  };

  // --- ส่วนหน้าจอ ---
  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-8">
        
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-purple-800">Rise to Gold</h1>
          <p className="text-gray-500 text-sm mt-1">ตรวจสอบเงื่อนไขการอัปเกรดสถานะ</p>
        </div>

        {/* ถ้ายังไม่ได้ล็อกอิน ให้โชว์ฟอร์ม */}
        {!isLoggedIn ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">ROP Number</label>
              <input 
                type="text" 
                value={ropNumber}
                onChange={(e) => setRopNumber(e.target.value)}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500" 
                placeholder="e.g. ME42484" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">PIN</label>
              <input 
                type="password" 
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500" 
                placeholder="****" 
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className={`w-full text-white font-bold py-3 px-4 rounded-lg transition duration-200 ${loading ? 'bg-purple-400' : 'bg-purple-600 hover:bg-purple-700'}`}
            >
              {loading ? 'กำลังตรวจสอบข้อมูล...' : 'เข้าสู่ระบบเพื่อตรวจสอบ'}
            </button>
            
            {errorMsg && <p className="text-red-500 text-sm text-center mt-2">{errorMsg}</p>}
          </form>
        ) : (
          
          /* ถ้าล็อกอินผ่านแล้ว ให้โชว์โปรไฟล์ */
          <div className="space-y-6">
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
              <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">ข้อมูลสมาชิก</h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <div className="text-gray-500">ROP Number:</div>
                <div className="font-bold text-gray-800 text-right">{member?.ropNumber}</div>
                <div className="text-gray-500">ชื่อ-นามสกุล:</div>
                <div className="font-bold text-gray-800 text-right">{member?.firstName} {member?.lastName}</div>
                <div className="text-gray-500">สถานะ:</div>
                <div className="font-bold text-gray-800 text-right">{member?.tier}</div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm text-gray-600">ไมล์สะสมจากธนาคาร</div>
                <div className="text-lg font-bold text-gray-800">{qualification?.bblMiles?.toLocaleString()} ไมล์</div>
              </div>
              
              <div className={`w-full text-center py-2 rounded font-bold text-sm ${qualification?.status === 'Pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {qualification?.status === 'Pass' ? 'ผ่านเงื่อนไข (Pass)' : 'ไม่ผ่านเงื่อนไข (Failed)'}
              </div>
            </div>

            {qualification?.status === 'Pass' && (
              <button 
                onClick={handleCheckout} 
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 shadow-md"
              >
                ชำระเงิน 330,000 บาท
              </button>
            )}

            <button onClick={() => setIsLoggedIn(false)} className="w-full text-gray-500 hover:text-gray-700 text-sm font-medium py-2">
              ออกจากระบบ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}