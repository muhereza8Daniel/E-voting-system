import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../AppContext';

const VoterVerification = () => {
  const { requestOTP, confirmOTP, user } = useContext(AppContext);
  const [regNo, setRegNo] = useState(user?.id || '');
  const [otp, setOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [token, setToken] = useState('');
  const navigate = useNavigate();

  const handleRequestOTP = async () => {
    const res = await requestOTP(regNo);
    if (res.success) setOtpRequested(true);
  };

  const handleConfirmOTP = async () => {
    const res = await confirmOTP(regNo, otp);
    if (res.success) {
      setToken(res.token);
      localStorage.setItem('ballotToken', res.token); // For demo
      navigate('/voter/ballot');
    }
  };

  return (
    <div className="verification-container">
      <h2>Voter Verification</h2>
      <input placeholder="Registration No" value={regNo} onChange={(e) => setRegNo(e.target.value)} />
      <button onClick={handleRequestOTP}>Request OTP</button>
      {otpRequested && (
        <>
          <input placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
          <button onClick={handleConfirmOTP}>Confirm</button>
        </>
      )}
    </div>
  );
};

export default VoterVerification;