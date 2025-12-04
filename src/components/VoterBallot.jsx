import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../AppContext';

const VoterBallot = () => {
  const { positions, candidates, castVote, ballots } = useContext(AppContext);
  const [token, setToken] = useState(localStorage.getItem('ballotToken') || '');
  const [votesData, setVotesData] = useState({});

  useEffect(() => {
    if (!token) alert('No valid token. Verify first.');
  }, [token]);

  const handleVoteChange = (positionId, candidateId) => {
    setVotesData({ ...votesData, [positionId]: candidateId });
  };

  const handleCastVote = async () => {
    for (const [position_id, candidate_id] of Object.entries(votesData)) {
      const res = await castVote(token, { position_id: parseInt(position_id), candidate_id: parseInt(candidate_id) });
      if (!res.success) alert(res.message);
    }
    localStorage.removeItem('ballotToken');
  };

  return (
    <div className="ballot-container">
      <h2>Cast Your Vote</h2>
      {positions.map(pos => (
        <section key={pos.id}>
          <h3>{pos.name}</h3>
          {candidates.filter(c => c.position_id === pos.id && c.status === 'APPROVED').map(can => (
            <div key={can.id}>
              <input type="radio" name={`pos-${pos.id}`} onChange={() => handleVoteChange(pos.id, can.id)} />
              {can.name}
            </div>
          ))}
        </section>
      ))}
      <button onClick={handleCastVote}>Submit Vote</button>
    </div>
  );
};

export default VoterBallot;