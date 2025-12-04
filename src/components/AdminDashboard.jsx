import React, { useState, useContext } from 'react';
import { AppContext } from '../AppContext';
import Papa from 'papaparse';

const AdminDashboard = () => {
  const { positions, createPosition, eligibleVoters, importEligibleVoters, getTurnout, auditLog } = useContext(AppContext);
  const [positionData, setPositionData] = useState({ name: '', seats: 1, opens_at: '', closes_at: '' });
  const [csvFile, setCsvFile] = useState(null);

  const handleCreatePosition = () => {
    createPosition(positionData);
    setPositionData({ name: '', seats: 1, opens_at: '', closes_at: '' });
  };

  const handleImportVoters = () => {
    if (csvFile) {
      Papa.parse(csvFile, {
        header: true,
        complete: (results) => {
          const data = results.data.map((row, index) => ({ id: eligibleVoters.length + index + 1, ...row, status: 'ELIGIBLE' }));
          importEligibleVoters(data);
        }
      });
    }
  };

  const turnout = getTurnout();

  return (
    <div className="dashboard-container">
      <h2>Admin Dashboard</h2>
      <section>
        <h3>Create Position</h3>
        <input placeholder="Name" value={positionData.name} onChange={(e) => setPositionData({ ...positionData, name: e.target.value })} />
        <input type="number" placeholder="Seats" value={positionData.seats} onChange={(e) => setPositionData({ ...positionData, seats: e.target.value })} />
        <input type="datetime-local" placeholder="Opens At" value={positionData.opens_at} onChange={(e) => setPositionData({ ...positionData, opens_at: e.target.value })} />
        <input type="datetime-local" placeholder="Closes At" value={positionData.closes_at} onChange={(e) => setPositionData({ ...positionData, closes_at: e.target.value })} />
        <button onClick={handleCreatePosition}>Create</button>
      </section>
      <section>
        <h3>Import Eligible Voters (CSV)</h3>
        <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} />
        <button onClick={handleImportVoters}>Import</button>
      </section>
      <section>
        <h3>Live Turnout</h3>
        <p>Eligible: {turnout.eligible} | Verified: {turnout.verified} | Voted: {turnout.voted}</p>
      </section>
      <section>
        <h3>Audit Log</h3>
        <ul>
          {auditLog.map((log, i) => <li key={i}>{log.action} - {log.entity_id} at {log.created_at}</li>)}
        </ul>
      </section>
    </div>
  );
};

export default AdminDashboard;