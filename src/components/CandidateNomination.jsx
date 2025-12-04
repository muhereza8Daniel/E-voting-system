import React, { useState, useContext } from 'react';
import { AppContext } from '../AppContext';

const CandidateNomination = () => {
  const { positions, submitNomination } = useContext(AppContext);
  const [nomData, setNomData] = useState({ name: '', position_id: '', program: '', manifesto_url: '', photo_url: '' });

  const handleSubmit = () => {
    submitNomination(nomData);
    setNomData({ name: '', position_id: '', program: '', manifesto_url: '', photo_url: '' });
  };

  return (
    <div className="nomination-container">
      <h2>Submit Nomination</h2>
      <input placeholder="Name" value={nomData.name} onChange={(e) => setNomData({ ...nomData, name: e.target.value })} />
      <select value={nomData.position_id} onChange={(e) => setNomData({ ...nomData, position_id: e.target.value })}>
        <option value="">Select Position</option>
        {positions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <input placeholder="Program" value={nomData.program} onChange={(e) => setNomData({ ...nomData, program: e.target.value })} />
      <input type="file" onChange={(e) => setNomData({ ...nomData, manifesto_url: URL.createObjectURL(e.target.files[0]) })} /> {/* Mock upload */}
      <input type="file" onChange={(e) => setNomData({ ...nomData, photo_url: URL.createObjectURL(e.target.files[0]) })} /> {/* Mock upload */}
      <button onClick={handleSubmit}>Submit</button>
    </div>
  );
};

export default CandidateNomination;