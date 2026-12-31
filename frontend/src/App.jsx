import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app2-osku.onrender.com/api";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [loading, setLoading] = useState(false);
    const [duplicateOpen, setDuplicateOpen] = useState(false);

    const showMessage = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post(`${API}/login`, { username, password });
            const receivedToken = response.data.token;
            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            showMessage("Welcome back. You are securely signed in.");
            await fetchStudents(receivedToken);
        } catch (error) {
            showMessage(error.response?.data?.message || "Login failed. Please try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(`${API}/students`, {
                headers: { Authorization: `Bearer ${jwtToken}` }
            });
            setStudents(response.data.students);
        } catch (error) {
            showMessage(error.response?.data?.message || "Unable to fetch students.", "error");
        }
    };

    const addStudent = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API}/students`, { name, course }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setName("");
            setCourse("");
            showMessage("Student added successfully.");
            await fetchStudents();
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Unable to add student.";
            if (error.response?.status === 409) {
                setDuplicateOpen(true);
            } else {
                showMessage(errorMessage, "error");
            }
        }
    };

    const deleteStudent = async (id) => {
        if (!window.confirm("Are you sure you want to remove this student?")) return;
        try {
            await axios.delete(`${API}/students/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchStudents();
            showMessage("Student removed successfully.");
        } catch (error) {
            showMessage(error.response?.data?.message || "Delete failed.", "error");
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setUsername("");
        setPassword("");
        showMessage("You have been signed out.");
    };

    return (
        <main className="app-shell">
            <header className="topbar">
                <a className="brand" href="/" aria-label="Aurelia home">
                    <span className="brand-mark">A</span>
                    <span className="brand-copy">
                        <strong>AURELIA</strong>
                        <small>STUDENT PORTAL</small>
                    </span>
                </a>
                <div className="topbar-right">
                    <span className="secure-label"><span className="status-dot" /> SECURE ACCESS</span>
                    {token && <div className="profile-area"><img className="profile-picture" src="/375473.jpeg" alt="Luffy profile" /><span className="profile-name">Admin</span><button className="button button-quiet button-small" onClick={logout}>Sign out <span aria-hidden="true">↗</span></button></div>}
                </div>
            </header>

            {!token ? (
                <section className="login-layout">
                    <div className="login-intro">
                        <div className="eyebrow"><span /> THE ART OF ORGANISATION</div>
                        <h1>Clarity in every<br /><em>student journey.</em></h1>
                        <p className="intro-copy">A considered space to manage student records with confidence, simplicity and care.</p>
                        <div className="intro-foot"><span className="ornament">✳</span><span>Thoughtfully designed.<br />Secure by intention.</span></div>
                    </div>
                    <div className="login-panel">
                        <div className="panel-kicker">WELCOME BACK</div>
                        <h2>Sign in to your<br />workspace.</h2>
                        <p className="panel-subtitle">Enter your credentials to continue.</p>
                        {message && <p className={`notice ${messageType}`} role="alert">{message}</p>}
                        <form onSubmit={handleLogin} className="login-form">
                            <label htmlFor="username">USERNAME</label>
                            <input id="username" type="text" placeholder="Enter your username" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required />
                            <label htmlFor="password">PASSWORD</label>
                            <input id="password" type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
                            <button className="button button-primary button-full" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"} <span aria-hidden="true">→</span></button>
                        </form>
                        <div className="login-security"><span aria-hidden="true">◇</span> Protected with JWT authentication</div>
                    </div>
                </section>
            ) : (
                <section className="dashboard">
                    <div className="dashboard-heading">
                        <div>
                            <div className="eyebrow"><span /> OVERVIEW</div>
                            <h1>Your student<br /><em>directory.</em></h1>
                            <p className="intro-copy">A clear view of the people and programmes in your care.</p>
                        </div>
                        <div className="date-card"><span className="date-symbol">✳</span><span>YOUR WORKSPACE</span><strong>Made for focus.</strong></div>
                    </div>

                    {message && <p className={`notice dashboard-notice ${messageType}`} role="status">{message}</p>}

                    <div className="stats-row">
                        <div className="stat-card"><span className="stat-label">TOTAL STUDENTS</span><strong>{students.length.toString().padStart(2, "0")}</strong><span className="stat-caption">Currently in your directory</span></div>
                        <div className="stat-card stat-card-accent"><span className="stat-label">ACCESS STATUS</span><strong className="access-value"><span className="status-dot" /> Verified</strong><span className="stat-caption">Your session is protected</span></div>
                    </div>

                    <div className="content-grid">
                        <section className="surface add-surface">
                            <div className="section-heading"><div><span className="section-index">01 / ADD</span><h2>New student</h2></div><span className="heading-icon">＋</span></div>
                            <p className="section-description">Add a student to your directory.</p>
                            <form onSubmit={addStudent} className="student-form">
                                <label htmlFor="student-name">STUDENT NAME</label>
                                <input id="student-name" placeholder="e.g. Alex Morgan" value={name} onChange={e => setName(e.target.value)} required />
                                <label htmlFor="student-course">COURSE / PROGRAMME</label>
                                <input id="student-course" placeholder="e.g. Computer Science" value={course} onChange={e => setCourse(e.target.value)} required />
                                <button className="button button-primary button-full" type="submit">Add student <span aria-hidden="true">→</span></button>
                            </form>
                        </section>

                        <section className="surface directory-surface">
                            <div className="section-heading"><div><span className="section-index">02 / DIRECTORY</span><h2>Student records</h2></div><button className="refresh-button" onClick={() => fetchStudents()} aria-label="Refresh student list" title="Refresh list">↻</button></div>
                            <p className="section-description">Your registered students and their programmes.</p>
                            {students.length === 0 ? (
                                <div className="empty-state"><span>◇</span><strong>Your directory is clear.</strong><p>New student records will appear here.</p></div>
                            ) : (
                                <div className="table-wrap">
                                    <table>
                                        <thead><tr><th>STUDENT</th><th>COURSE</th><th className="action-heading">ACTION</th></tr></thead>
                                        <tbody>{students.map(student => (
                                            <tr key={student.id}>
                                                <td><span className="student-avatar">{student.name.trim().charAt(0).toUpperCase()}</span><span className="student-name">{student.name}</span></td>
                                                <td className="course-cell">{student.course}</td>
                                                <td><button className="remove-button" onClick={() => deleteStudent(student.id)} aria-label={`Remove ${student.name}`}>Remove</button></td>
                                            </tr>
                                        ))}</tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>
                </section>
            )}

            {duplicateOpen && (
                <div className="modal-backdrop" onMouseDown={e => {
                    if (e.target === e.currentTarget) setDuplicateOpen(false);
                }}>
                    <section className="luxury-modal" role="alertdialog" aria-modal="true" aria-labelledby="duplicate-title" aria-describedby="duplicate-description">
                        <button className="modal-close" type="button" onClick={() => setDuplicateOpen(false)} aria-label="Close notification">×</button>
                        <div className="modal-emblem" aria-hidden="true"><span>!</span></div>
                        <div className="modal-kicker">RECORD ALREADY ON FILE</div>
                        <h2 id="duplicate-title">A familiar<br /><em>entry exists.</em></h2>
                        <p id="duplicate-description">This student is already part of your directory. To keep your records accurate, a duplicate entry has not been added.</p>
                        <div className="modal-rule"><span /></div>
                        <button className="modal-action" type="button" onClick={() => setDuplicateOpen(false)}>Understood <span aria-hidden="true">→</span></button>
                    </section>
                </div>
            )}

            <footer className="footer"><span>© {new Date().getFullYear()} AURELIA STUDENT PORTAL</span><span>DESIGNED FOR BETTER MANAGEMENT <b>✳</b></span></footer>
        </main>
    );
}

export default App;
