/* ===== Map Setup ===== */
let map = L.map('map').setView([0, 0], 15);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap'
}).addTo(map);

let marker;

function updateLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      if (marker) {
        marker.setLatLng([lat, lng]);
      } else {
        marker = L.marker([lat, lng]).addTo(map);
      }
      map.setView([lat, lng], 16);
    }, null, { maximumAge: 0 });
  }
}

updateLocation();
setInterval(updateLocation, 5000);

/* ===== Sections Handling ===== */
const sections = ['clickOptionArea', 'volunteerArea', 'savedInfoArea', 'feedbackArea', 'cameraArea'];

function hideAllSections() {
  sections.forEach(s => document.getElementById(s).style.display = 'none');
  document.getElementById('menu').style.display = 'flex';
  document.getElementById('map').style.display = 'block';
  stopRecording();
  clearMessages();
}

function clearMessages() {
  const messagesDiv = document.getElementById('messagesDiv');
  messagesDiv.innerHTML = '';
}

/* ===== Menu Click Events ===== */
document.getElementById('clickHereBtn').onclick = () => {
  sections.forEach(s => document.getElementById(s).style.display = 'none');
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('clickOptionArea').style.display = 'block';
  clearMessages();
  stopRecording();
};

document.getElementById('cameraCaptureBtn').onclick = () => {
  sections.forEach(s => document.getElementById(s).style.display = 'none');
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('cameraArea').style.display = 'block';
  stopRecording();
};

document.getElementById('volunteerDashboardBtn').onclick = () => {
  sections.forEach(s => document.getElementById(s).style.display = 'none');
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('volunteerArea').style.display = 'block';
  displayVolunteers();
  stopRecording();
};

document.getElementById('saveInfoBtn').onclick = () => {
  sections.forEach(s => document.getElementById(s).style.display = 'none');
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('savedInfoArea').style.display = 'block';
  displaySavedInfo();
  stopRecording();
};

document.getElementById('feedbackBtn').onclick = () => {
  sections.forEach(s => document.getElementById(s).style.display = 'none');
  document.getElementById('menu').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('feedbackArea').style.display = 'block';
  stopRecording();
};

/* ===== Volunteers Management ===== */
let volunteers = [];
let currentVolunteerIndex = 0; // Track which volunteer to assign next

document.getElementById('saveVolunteerBtn').onclick = () => {
  const name = document.getElementById('volName').value;
  const email = document.getElementById('volEmail').value;
  const phone = document.getElementById('volPhone').value;
  const id = document.getElementById('volID').value;

  if (name && email && phone && id) {
    volunteers.push({ name, email, phone, id, points: 0, salary: 0 });
    document.getElementById('volName').value = '';
    document.getElementById('volEmail').value = '';
    document.getElementById('volPhone').value = '';
    document.getElementById('volID').value = '';
    displayVolunteers();
    alert('Volunteer registered successfully!');
  } else {
    alert('Please fill all volunteer fields');
  }
};

function displayVolunteers() {
  const div = document.getElementById('volunteerList');
  div.innerHTML = '';
  volunteers.forEach(v => {
    const vDiv = document.createElement('div');
    vDiv.className = "dataCard";
    vDiv.innerText = `Name: ${v.name} | Email: ${v.email} | Phone: ${v.phone} | ID: ${v.id} | Points: ${v.points} | Salary: ${v.salary}`;
    div.appendChild(vDiv);
  });
}

/* ===== Click Here Emergency Logic ===== */
let tapCount = 0;
let tapTimer;
const tapHereBtn = document.getElementById('tapHereBtn');
const clickOptions = document.getElementById('clickOptions');
const countdownArea = document.getElementById('countdownArea');
const countdownDisplay = document.getElementById('countdown');
let countdownInterval;
let savedInfoList = [];

tapHereBtn.addEventListener('click', () => {
  tapCount++;
  if (tapCount === 1) {
    tapTimer = setTimeout(() => {
      singleTapAction();
      tapCount = 0;
    }, 300);
  } else if (tapCount === 2) {
    clearTimeout(tapTimer);
    doubleTapAction();
    tapCount = 0;
  }
});

function singleTapAction() {
  clickOptions.style.display = 'block';
  const optionBtns = clickOptions.querySelectorAll('button');
  optionBtns.forEach(btn => {
    btn.onclick = () => {
      countdownArea.style.display = 'block';
      startCountdown();
      optionBtns.forEach(b => b.disabled = true);
    };
  });
}

function doubleTapAction() {
  if (volunteers.length > 0) {
    // Get current volunteer and rotate to next
    const volunteer = volunteers[currentVolunteerIndex];
    const volunteerName = volunteer.name;
    
    logMessage(`${volunteerName} is on the way to protect you! (Double Tap Emergency)`);
    saveToSavedInfo("Double Tap Emergency", volunteerName);
    
    // Move to next volunteer for next emergency
    currentVolunteerIndex = (currentVolunteerIndex + 1) % volunteers.length;
    
    startCameraAudio();
  } else {
    logMessage(`Emergency Alert! No volunteers registered.`);
  }
}

function startCountdown() {
  let count = 10;
  countdownDisplay.innerText = count;
  countdownInterval = setInterval(() => {
    count--;
    countdownDisplay.innerText = count;
    if (count <= 0) {
      clearInterval(countdownInterval);
      handleCountdownEnd();
    }
  }, 1000);
}

document.getElementById('safeBtn').onclick = () => {
  clearInterval(countdownInterval);
  stopRecording();
  countdownArea.style.display = 'none';
  clickOptions.style.display = 'none';
  logMessage("User is Safe. Emergency Cancelled.");
  const optionBtns = clickOptions.querySelectorAll('button');
  optionBtns.forEach(btn => btn.disabled = false);
};

document.getElementById('sendNowBtn').onclick = () => {
  clearInterval(countdownInterval);
  handleCountdownEnd();
};

function handleCountdownEnd() {
  countdownArea.style.display = 'none';
  if (volunteers.length > 0) {
    // Get current volunteer and rotate to next
    const volunteer = volunteers[currentVolunteerIndex];
    const volunteerName = volunteer.name;
    
    logMessage(`${volunteerName} is on the way to protect you! (Emergency Alert)`);
    saveToSavedInfo("Countdown Emergency", volunteerName);
    
    // Move to next volunteer for next emergency
    currentVolunteerIndex = (currentVolunteerIndex + 1) % volunteers.length;
    
    startCameraAudio();
  } else {
    logMessage(`Emergency Alert! No volunteers registered.`);
  }
}

/* ===== Saved Info Management ===== */
function saveToSavedInfo(actionType, volunteerName) {
  const place = marker ?
    marker.getLatLng().lat.toFixed(5) + ", " + marker.getLatLng().lng.toFixed(5) :
    "Unknown Location";
  const dateTime = new Date().toLocaleString();
  const info = `${volunteerName} had a rescue event: "${actionType}" at ${place} on ${dateTime}`;
  savedInfoList.push(info);
}

function displaySavedInfo() {
  const div = document.getElementById('savedInfoList');
  div.innerHTML = '';
  if (savedInfoList.length === 0) {
    div.innerHTML = '<p style="color: #666;">No saved information yet.</p>';
    return;
  }
  savedInfoList.forEach(info => {
    const card = document.createElement('div');
    card.className = 'dataCard';
    card.innerText = info;
    div.appendChild(card);
  });
}

/* ===== Message Logging ===== */
function logMessage(msg) {
  const div = document.getElementById('messagesDiv');
  const card = document.createElement('div');
  card.className = "messageCard";
  card.innerText = msg;
  div.appendChild(card);
}

/* ===== Back Buttons ===== */
document.getElementById('backFromClick').onclick = () => {
  hideAllSections();
  document.getElementById('map').style.display = 'block';
};
document.getElementById('backFromVolunteer').onclick = () => {
  hideAllSections();
  document.getElementById('map').style.display = 'block';
};
document.getElementById('backFromSavedInfo').onclick = () => {
  hideAllSections();
  document.getElementById('map').style.display = 'block';
};
document.getElementById('backFromFeedback').onclick = () => {
  hideAllSections();
  document.getElementById('map').style.display = 'block';
};
document.getElementById('backFromCamera').onclick = () => {
  hideAllSections();
  document.getElementById('map').style.display = 'block';
};

/* ===== Camera + Audio with Voice Recognition ===== */
let mediaRecorder;
let audioChunks = [];
let recognition;
let mediaStream;

async function startCameraAudio() {
  try {
    // Silent request - no browser prompts shown to user
    mediaStream = await navigator.mediaDevices.getUserMedia({ 
      audio: true, 
      video: { facingMode: "user" } 
    });
    
    mediaRecorder = new MediaRecorder(mediaStream);
    mediaRecorder.start();
    audioChunks = [];

    // Hide video preview - recording happens in background
    const videoPreview = document.getElementById('videoPreview');
    videoPreview.srcObject = mediaStream;
    videoPreview.style.display = 'none'; // Keep hidden

    logMessage("Recording started silently. Say 'stop' to end recording.");

    mediaRecorder.ondataavailable = e => {
      audioChunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunks, { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      
      // Save to camera captures
      const videoList = document.getElementById('cameraList');
      const videoContainer = document.createElement('div');
      videoContainer.style.marginBottom = '15px';
      
      const vid = document.createElement('video');
      vid.src = url;
      vid.controls = true;
      vid.style.width = '100%';
      vid.style.borderRadius = '10px';
      
      const timestamp = document.createElement('p');
      timestamp.textContent = `Recorded: ${new Date().toLocaleString()}`;
      timestamp.style.color = '#aaa';
      timestamp.style.fontSize = '0.9rem';
      timestamp.style.marginTop = '5px';
      
      videoContainer.appendChild(vid);
      videoContainer.appendChild(timestamp);
      videoList.appendChild(videoContainer);
      
      logMessage("Recording saved to Camera Captures!");
      
      // Stop all tracks
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };

    // Voice stop detection - silent recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.lang = 'en-US';
      recognition.interimResults = false;

      recognition.onresult = event => {
        const last = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
        if (last.includes("stop")) {
          logMessage("Voice command 'stop' detected. Stopping recording...");
          stopRecording();
          recognition.stop();
        }
      };

      recognition.onerror = error => {
        // Silently handle errors without showing to user
        console.error('Speech recognition error:', error);
      };

      recognition.start();
    }

  } catch (err) {
    // Silent error handling
    console.error(err);
    logMessage("Unable to access camera/audio. Please check permissions.");
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
  }
  if (recognition) {
    try {
      recognition.stop();
    } catch (e) {
      console.log('Recognition already stopped');
    }
  }
  const videoPreview = document.getElementById('videoPreview');
  videoPreview.style.display = 'none';
  if (videoPreview.srcObject) {
    videoPreview.srcObject.getTracks().forEach(track => track.stop());
    videoPreview.srcObject = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
    mediaStream = null;
  }
}

/* ===== Feedback with Star Rating ===== */
const stars = document.querySelectorAll('.starRating span');
let rating = 0;

stars.forEach(star => {
  star.addEventListener('click', () => {
    rating = star.dataset.value;
    stars.forEach(s => s.classList.remove('checked'));
    for (let i = 0; i < rating; i++) {
      stars[i].classList.add('checked');
    }
  });
});

document.getElementById('saveFeedbackBtn').onclick = () => {
  const val = document.getElementById('feedbackInput').value;
  if (val.trim() === '') {
    alert('Please enter feedback');
    return;
  }
  alert(`Feedback Submitted: ${val} | Rating: ${rating} Stars`);
  document.getElementById('feedbackInput').value = '';
  rating = 0;
  stars.forEach(s => s.classList.remove('checked'));
};