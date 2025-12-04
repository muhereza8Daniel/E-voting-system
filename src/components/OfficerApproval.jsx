import React, { useState, useContext } from 'react';
import { AppContext } from '../AppContext';

const OfficerApproval = () => {
  const { candidates, approveCandidate, rejectCandidate } = useContext(AppContext);
  const [reason, setReason] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const handleApprove = () => {
    if (selectedId) approveCandidate(selectedId, reason);
    setReason('');
    setSelectedId(null);
  };

  const handleReject = () => {
    if (selectedId) rejectCandidate(selectedId, reason);
    setReason('');
    setSelectedId(null);
  };

  return (
    <div className="approval-container">
      <h2>Officer Approval</h2>
      <ul>
        {candidates.map(c => (
          <li key={c.id}>
            {c.name} for {c.position_id} - Status: {c.status}
            <button onClick={() => setSelectedId(c.id)}>Select</button>
          </li>
        ))}
      </ul>
      {selectedId && (
        <div>
          <input placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button onClick={handleApprove}>Approve</button>
          <button onClick={handleReject}>Reject</button>
        </div>
      )}
    </div>
  );
};

export default OfficerApproval;