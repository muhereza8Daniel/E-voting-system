import React, { useContext } from 'react';
import { AppContext } from '../AppContext';
import jsPDF from 'jspdf';
import Papa from 'papaparse';

const Reports = () => {
  const { positions, candidates, getTurnout, getResults, auditLog } = useContext(AppContext);

  const turnout = getTurnout();

  const exportCSV = (type) => {
    let data;
    if (type === 'turnout') data = [turnout];
    else if (type === 'results') {
      data = positions.map(pos => ({ position: pos.name, results: JSON.stringify(getResults(pos.id)) }));
    } else if (type === 'audit') data = auditLog;
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${type}.csv`;
    link.click();
  };

  const exportPDF = (type) => {
    const doc = new jsPDF();
    doc.text(type.toUpperCase(), 10, 10);
    if (type === 'turnout') {
      doc.text(`Eligible: ${turnout.eligible}`, 10, 20);
      doc.text(`Verified: ${turnout.verified}`, 10, 30);
      doc.text(`Voted: ${turnout.voted}`, 10, 40);
    } else if (type === 'results') {
      positions.forEach((pos, i) => {
        doc.text(`${pos.name}: ${JSON.stringify(getResults(pos.id))}`, 10, 20 + i * 10);
      });
    } else if (type === 'audit') {
      auditLog.forEach((log, i) => {
        doc.text(`${log.action} - ${log.entity_id} at ${log.created_at}`, 10, 20 + i * 10);
      });
    }
    doc.save(`${type}.pdf`);
  };

  return (
    <div className="reports-container">
      <h2>Reports</h2>
      <section>
        <h3>Turnout</h3>
        <p>Eligible: {turnout.eligible} | Verified: {turnout.verified} | Voted: {turnout.voted}</p>
        <button onClick={() => exportCSV('turnout')}>Export CSV</button>
        <button onClick={() => exportPDF('turnout')}>Export PDF</button>
      </section>
      <section>
        <h3>Results</h3>
        {positions.map(pos => (
          <div key={pos.id}>
            <h4>{pos.name}</h4>
            <ul>
              {Object.entries(getResults(pos.id)).map(([canId, count]) => {
                const can = candidates.find(c => c.id === parseInt(canId));
                return <li key={canId}>{can?.name}: {count}</li>;
              })}
            </ul>
          </div>
        ))}
        <button onClick={() => exportCSV('results')}>Export CSV</button>
        <button onClick={() => exportPDF('results')}>Export PDF</button>
      </section>
      <section>
        <h3>Audit Log</h3>
        <ul>
          {auditLog.map((log, i) => <li key={i}>{log.action} - {log.entity_id} at {log.created_at}</li>)}
        </ul>
        <button onClick={() => exportCSV('audit')}>Export CSV</button>
        <button onClick={() => exportPDF('audit')}>Export PDF</button>
      </section>
    </div>
  );
};

export default Reports;