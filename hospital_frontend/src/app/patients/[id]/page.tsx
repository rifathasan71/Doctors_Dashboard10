'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type Patient = {
id: number;
name: string;
gender: string;
age: number;
diagnosis?: string;
prescription?: string;
treatment_plan?: string;
progress_notes?: string;
next_appointment?: string;
};

export default function PatientDetailPage() {
const { id } = useParams();
const [patient, setPatient] = useState<Patient | null>(null);
const [loading, setLoading] = useState(true);
const [isEditing, setIsEditing] = useState(false);
const [formData, setFormData] = useState({
diagnosis: '',
prescription: '',
treatment_plan: '',
progress_notes: '',
next_appointment: '',
//remove this
});

const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
const [showMessageBox, setShowMessageBox] = useState(false);
const [messages, setMessages] = useState<any[]>([]);
const [newMessage, setNewMessage] = useState('');
const [isSending, setIsSending] = useState(false);
const [messageStatus, setMessageStatus] = useState('');

useEffect(() => {
const fetchPatient = async () => {
try {
const res = await fetch(`http://localhost:5000/patients/${id}`, {
headers: {
Authorization: `Bearer ${token}`,
},
});


    const data = await res.json();

    if (res.ok) {
      setPatient(data);
      setFormData({
        diagnosis: data.diagnosis || '',
        prescription: data.prescription || '',
        treatment_plan: data.treatment_plan || '',
        progress_notes: data.progress_notes || '',
        next_appointment: data.next_appointment?.slice(0, 10) || '',
        
      });
    } else {
      alert(data.message || 'Failed to fetch patient');
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    setLoading(false);
  }
};



if (id && token) {
  fetchPatient();
}
}, [id, token]);

//fetch message
const fetchMessages = async () => {
try {
const res = await fetch(`http://localhost:5000/messages/patient/${id}`, {
headers: {
Authorization: `Bearer ${token}`,
},
});
const data = await res.json();
if (res.ok) {
setMessages(data);
} else {
setMessages([]);
}
} catch (err) {
console.error('Failed to fetch messages', err);
}
};

//send message
const sendMessage = async () => {
try {
const res = await fetch('http://localhost:5000/messages', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
Authorization: `Bearer ${token}`,
},
body: JSON.stringify({
patientId: Number(id),
content: newMessage,
}),
});

const data = await res.json();
if (res.ok) {
  setMessageStatus('Message sent successfully');
  setNewMessage('');
  fetchMessages(); // update messages
} else {
  setMessageStatus('Failed to send message');
}
} catch (err) {
console.error('Error sending message:', err);
setMessageStatus('An error occurred');
}
};

const handleUpdate = async () => {
try {
const promises = [];


  promises.push(
    fetch(`http://localhost:5000/patients/${id}/medical`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        diagnosis: formData.diagnosis,
        prescription: formData.prescription,
        treatment_plan: formData.treatment_plan,
      }),
    })
  );

  promises.push(
    fetch(`http://localhost:5000/patients/${id}/progress`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        progress_notes: formData.progress_notes,
        next_appointment: formData.next_appointment,
      }),
    })
  );

  

  await Promise.all(promises);
  alert('Update successful');
  setIsEditing(false);
} catch (err) {
  console.error('Update error:', err);
  alert('Update failed');
}
};

const handleDownloadPdf = async () => {
try {
const res = await fetch(`http://localhost:5000/patients/${id}/prescription/pdf`, {
    method:'GET',
headers: {
Authorization: `Bearer ${token}`,
},
});


if (!res.ok) {
  throw new Error('Failed to generate PDF');
}

const blob = await res.blob();
const url = window.URL.createObjectURL(blob);
const link = document.createElement('a');
link.href = url;
link.download = `Prescription_Patient_${id}.pdf`;
document.body.appendChild(link);
link.click();
link.remove();
} catch (err) {
console.error('PDF download error:', err);
alert('Could not download PDF');
}
};



if (loading) return <div className="text-center">Loading...</div>;
if (!patient) return <div className="text-center text-red-500">No patient data found</div>;

return (

<div className="bg-white p-6 rounded-lg shadow space-y-3"> <h1 className="text-3xl font-bold text-blue-800">Patient Details</h1>
{!isEditing ? (
  <div className="p-6 space-y-4 bg-blue-800 rounded-xl shadow-md text-white">
    <p><strong>Name:</strong> {patient.name}</p>
    <p><strong>Gender:</strong> {patient.gender}</p>
    <p><strong>Age:</strong> {patient.age}</p>
    <p><strong>Diagnosis:</strong> {patient.diagnosis || 'N/A'}</p>
    <p><strong>Prescription:</strong> {patient.prescription || 'N/A'}</p>
    <p><strong>Treatment Plan:</strong> {patient.treatment_plan || 'N/A'}</p>
    <p><strong>Progress Notes:</strong> {patient.progress_notes || 'N/A'}</p>
    <p><strong>Next Appointment:</strong> {patient.next_appointment?.slice(0, 10) || 'N/A'}</p>
    
    <br/>

    <button className="bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold py-2 px-6 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition duration-300" onClick={handleDownloadPdf}>
      Download Prescription PDF
    </button>
    <br/>
    <br />
    <button className="bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold py-2 px-6 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition duration-300" onClick={() => setIsEditing(true)}>
      Edit
    </button>

    
    <div className="flex gap-4 mt-4">
      <button
        className="bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold py-2 px-6 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition duration-300"
        onClick={() => {
          fetchMessages();
          setShowMessageBox(true);
        }}
      >
        Send Message
      </button>
    </div>

    
    {showMessageBox && (
      <div className="mt-6 bg-base-200 p-4 rounded space-y-4">
        <h2 className="text-lg font-semibold">Messages</h2>

        <div className="max-h-48 overflow-y-auto space-y-2">
          {messages.length === 0 ? (
            <p className="text-sm text-gray-500">No messages yet</p>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="bg-base-100 p-3 rounded shadow-sm">
                <p>{msg.content}</p>
              </div>
            ))
          )}
        </div>

        <textarea
          className="textarea textarea-bordered w-textarea textarea-bordered bg-white text-black placeholder-gray-1000"
          rows={3}
          placeholder="Write a message"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        ></textarea>
        <br/>

        <button
          onClick={sendMessage}
          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-2 px-6 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition duration-300"
          disabled={!newMessage.trim()}
        >
          Send Message
        </button>

        {messageStatus && <p className="text-info">{messageStatus}</p>}
      </div>
    )}
  </div>
) : (
  
   
    <div className="overflow-x-auto bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-xl p-4 text-white">
      <h2 className="text-lg font-semibold">Edit Patient Information</h2>

 <p><strong>Diagnosis:</strong> {patient.diagnosis || 'N/A'}</p>
<input
        type="text"
        placeholder="Diagnosis"
        className="input input-bordered w-full  bg-white text-black"
        value={formData.diagnosis}
        onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
      />
<br/>
<br/>
 <p><strong>Prescription:</strong> {patient.prescription || 'N/A'}</p>
    <input
        type="text"
        placeholder="Prescription"
        className="input input-bordered w-full  bg-white text-black"
        value={formData.prescription}
        onChange={(e) => setFormData({ ...formData, prescription: e.target.value })}
      />
<br/><br/>
    <p><strong>Treatment Plan:</strong> {patient.treatment_plan || 'N/A'}</p>
    <input
        type="text"
        placeholder="Treatment Plan"
        className="input input-bordered w-full  bg-white text-black"
        value={formData.treatment_plan}
        onChange={(e) => setFormData({ ...formData, treatment_plan: e.target.value })}
      />
<br/><br/>
   
   
   
    <p><strong>Progress Notes:</strong> {patient.progress_notes || 'N/A'}</p>
     <textarea
        placeholder="Progress Notes"
        className="textarea textarea-bordered w-full  bg-white text-black"
        value={formData.progress_notes}
        onChange={(e) => setFormData({ ...formData, progress_notes: e.target.value })}
      />
<br/><br/>
    <p><strong>Next Appointment:</strong> {patient.next_appointment?.slice(0, 10) || 'N/A'}</p>
     <input
        type="date"
        className="input input-bordered w-full  bg-white text-black"
        value={formData.next_appointment}
        onChange={(e) => setFormData({ ...formData, next_appointment: e.target.value })}
      />
<br/><br/>
   

      <div className="flex space-x-4 mt-4">
        <button className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded" onClick={handleUpdate}>
          Save
        </button>
        <button className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded" onClick={() => setIsEditing(false)}>
          Cancel
        </button>
      </div>
    </div>
  )}
</div>
);
}