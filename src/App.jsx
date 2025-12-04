import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Components/Login';
import AdminDashboard from './components/AdminDashboard';
import OfficerApproval from './components/OfficerApproval';
import CandidateNomination from './components/CandidateNomination';
import VoterVerification from './components/VoterVerification';
import VoterBallot from './components/VoterBallot';
import Reports from './components/Reports';
import { AppContext } from './AppContext';
import { Link } from 'react-router-dom';

function App() {
  const [positions, setPositions] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [eligibleVoters, setEligibleVoters] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [ballots, setBallots] = useState([]);
  const [votes, setVotes] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [user, setUser] = useState(null); // { role, id }

  // Mock API functions
  const createPosition = (data) => {
    return new Promise((resolve) => {
      const newPosition = { id: positions.length + 1, ...data };
      setPositions([...positions, newPosition]);
      setAuditLog([...auditLog, { action: 'create_position', entity_id: newPosition.id, created_at: new Date().toISOString() }]);
      resolve({ success: true });
    });
  };

  const submitNomination = (data) => {
    return new Promise((resolve) => {
      const newCandidate = { id: candidates.length + 1, status: 'SUBMITTED', ...data };
      setCandidates([...candidates, newCandidate]);
      setAuditLog([...auditLog, { action: 'submit_nomination', entity_id: newCandidate.id, created_at: new Date().toISOString() }]);
      resolve({ success: true });
    });
  };

  const approveCandidate = (id, reason) => {
    return new Promise((resolve) => {
      setCandidates(candidates.map(c => c.id === id ? { ...c, status: 'APPROVED', reason } : c));
      setAuditLog([...auditLog, { action: 'approve_candidate', entity_id: id, created_at: new Date().toISOString() }]);
      resolve({ success: true });
    });
  };

  const rejectCandidate = (id, reason) => {
    return new Promise((resolve) => {
      setCandidates(candidates.map(c => c.id === id ? { ...c, status: 'REJECTED', reason } : c));
      setAuditLog([...auditLog, { action: 'reject_candidate', entity_id: id, created_at: new Date().toISOString() }]);
      resolve({ success: true });
    });
  };

  const importEligibleVoters = (csvData) => {
    return new Promise((resolve) => {
      // Simulate CSV parse (using PapaParse in component)
      setEligibleVoters([...eligibleVoters, ...csvData]);
      resolve({ success: true });
    });
  };

  const requestOTP = (regNo) => {
    return new Promise((resolve) => {
      const voter = eligibleVoters.find(v => v.reg_no === regNo);
      if (voter && voter.status === 'ELIGIBLE') {
        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Mock OTP
        console.log(`Mock OTP sent: ${otp}`); // In real, send email/SMS
        resolve({ success: true, otp_hash: otp }); // Store hash in real
      } else {
        resolve({ success: false });
      }
    });
  };

  const confirmOTP = (regNo, otp) => {
    return new Promise((resolve) => {
      // Mock validation
      if (otp === '123456') { // Fixed for demo
        const voter = eligibleVoters.find(v => v.reg_no === regNo);
        const token = `token-${Math.random().toString(36).substr(2)}`;
        setVerifications([...verifications, { voter_id: voter.id, ballot_token: token, verified_at: new Date().toISOString() }]);
        setBallots([...ballots, { id: ballots.length + 1, voter_id: voter.id, issued_at: new Date().toISOString() }]);
        setAuditLog([...auditLog, { action: 'verify_voter', entity_id: voter.id, created_at: new Date().toISOString() }]);
        resolve({ success: true, token });
      } else {
        resolve({ success: false });
      }
    });
  };

  const castVote = (token, voteData) => {
    return new Promise((resolve) => {
      const verification = verifications.find(v => v.ballot_token === token && !v.consumed_at);
      if (verification) {
        const ballot = ballots.find(b => b.voter_id === verification.voter_id && !b.consumed_at);
        if (ballot) {
          // Check window
          const position = positions.find(p => p.id === voteData.position_id);
          const now = new Date();
          if (now >= new Date(position.opens_at) && now <= new Date(position.closes_at)) {
            // Prevent double vote for position
            if (!votes.some(v => v.ballot_id === ballot.id && v.position_id === voteData.position_id)) {
              const newVote = { id: votes.length + 1, ballot_id: ballot.id, ...voteData, cast_at: new Date().toISOString() };
              setVotes([...votes, newVote]);
              setBallots(ballots.map(b => b.id === ballot.id ? { ...b, consumed_at: new Date().toISOString() } : b));
              setVerifications(verifications.map(v => v.ballot_token === token ? { ...v, consumed_at: new Date().toISOString() } : v));
              setAuditLog([...auditLog, { action: 'cast_vote', entity_id: ballot.id, created_at: new Date().toISOString() }]);
              resolve({ success: true });
              return;
            }
          }
        }
      }
      resolve({ success: false, message: 'Invalid or consumed token, or voting window closed.' });
    });
  };

  const getTurnout = () => {
    const eligible = eligibleVoters.length;
    const verified = verifications.length;
    const voted = ballots.filter(b => b.consumed_at).length;
    return { eligible, verified, voted };
  };

  const getResults = (positionId) => {
    const positionVotes = votes.filter(v => v.position_id === positionId);
    const tallies = {};
    positionVotes.forEach(v => {
      tallies[v.candidate_id] = (tallies[v.candidate_id] || 0) + 1;
    });
    return tallies;
  };

  const login = (role, id) => setUser({ role, id });
  const logout = () => setUser(null);

  const value = {
    positions, candidates, eligibleVoters, verifications, ballots, votes, auditLog, user,
    createPosition, submitNomination, approveCandidate, rejectCandidate,
    importEligibleVoters, requestOTP, confirmOTP, castVote, getTurnout, getResults,
    login, logout
  };

  return (
    <AppContext.Provider value={value}>
          <header style={{ backgroundColor: "dodgerblue", padding: "8px", borderRadius: "10px", color: "white", textAlign:"center"}}>
          <h1>UCU E-Voting System 2025</h1>
        </header>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
          <Route path="/officer" element={user?.role === 'officer' ? <OfficerApproval /> : <Navigate to="/login" />} />
          <Route path="/candidate" element={user?.role === 'candidate' ? <CandidateNomination /> : <Navigate to="/login" />} />
          <Route path="/voter/verify" element={user?.role === 'voter' ? <VoterVerification /> : <Navigate to="/login" />} />
          <Route path="/voter/ballot" element={user?.role === 'voter' ? <VoterBallot /> : <Navigate to="/login" />} />
          <Route path="/reports" element={user?.role === 'admin' || user?.role === 'officer' ? <Reports /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AppContext.Provider>
  );
}

export default App;
