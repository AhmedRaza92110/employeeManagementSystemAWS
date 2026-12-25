'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const emptyForm = { first_name:'', last_name:'', email:'', phone:'', department:'Engineering', job_title:'', employment_status:'Active', salary:'', hire_date:'' };
const money = value => new Intl.NumberFormat('en-PK', { style:'currency', currency:'PKR', maximumFractionDigits:0 }).format(Number(value || 0));

export default function Home() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (department) params.set('department', department);
      const [employeeRes, deptRes] = await Promise.all([
        fetch(`${API}/employees?${params}`), fetch(`${API}/meta/departments`)
      ]);
      if (!employeeRes.ok || !deptRes.ok) throw new Error('Could not load employee data. Check that the API is running.');
      setEmployees(await employeeRes.json()); setDepartments(await deptRes.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [search, status, department]);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter(e => e.employment_status === 'Active').length,
    leave: employees.filter(e => e.employment_status === 'On Leave').length,
    departments: new Set(employees.map(e => e.department)).size
  }), [employees]);

  function openAdd() { setEditing(null); setForm(emptyForm); setModal(true); }
  function openEdit(employee) {
    setEditing(employee.id);
    setForm({ ...employee, salary:String(employee.salary), hire_date:String(employee.hire_date).slice(0,10) });
    setModal(true);
  }
  function change(e) { setForm(prev => ({ ...prev, [e.target.name]:e.target.value })); }

  async function save(e) {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const res = await fetch(`${API}/employees${editing ? `/${editing}` : ''}`, {
        method: editing ? 'PUT' : 'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...form, salary:Number(form.salary)})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save employee');
      setModal(false); await load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function remove(employee) {
    if (!window.confirm(`Delete ${employee.first_name} ${employee.last_name}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API}/employees/${employee.id}`, {method:'DELETE'});
      if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Delete failed'); }
      await load();
    } catch(e) { setError(e.message); }
  }

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">P</span><span>PeopleDesk</span></div>
      <div className="nav-label">WORKSPACE</div>
      <div className="nav-item active"><span>▦</span> Employees</div>
      <div className="sidebar-bottom"><div className="avatar">AD</div><div><b>Admin Dashboard</b><small>Local workspace</small></div></div>
    </aside>
    <section className="content">
      <header className="topbar"><div><span className="eyebrow">WORKSPACE / PEOPLE</span><h1>Employee management</h1><p>Manage your people, teams and employee records.</p></div><button className="primary" onClick={openAdd}>＋ Add employee</button></header>
      {error && <div className="alert">{error}</div>}
      <div className="stats">
        <Stat label="Total employees" value={stats.total} icon="♙" note="In current results"/>
        <Stat label="Active employees" value={stats.active} icon="✓" note="Currently active"/>
        <Stat label="On leave" value={stats.leave} icon="◷" note="Temporarily away"/>
        <Stat label="Departments" value={stats.departments} icon="▤" note="In current results"/>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>All employees</h2><p>Directory and employee details</p></div><span className="count">{employees.length} records</span></div>
        <div className="filters">
          <input aria-label="Search employees" placeholder="⌕  Search name, email or role..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <select aria-label="Filter department" value={department} onChange={e=>setDepartment(e.target.value)}><option value="">All departments</option>{departments.map(d=><option key={d}>{d}</option>)}</select>
          <select aria-label="Filter status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>Active</option><option>On Leave</option><option>Terminated</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>JOB TITLE</th><th>STATUS</th><th>SALARY</th><th>HIRE DATE</th><th></th></tr></thead>
          <tbody>{loading ? <tr><td colSpan="7" className="empty">Loading employees...</td></tr> : employees.length === 0 ? <tr><td colSpan="7" className="empty">No employees found. Add your first employee.</td></tr> : employees.map(e=><tr key={e.id}>
            <td><div className="person"><span className="person-avatar">{e.first_name[0]}{e.last_name[0]}</span><span><b>{e.first_name} {e.last_name}</b><small>{e.email}</small></span></div></td>
            <td>{e.department}</td><td>{e.job_title}</td><td><span className={`status ${e.employment_status.toLowerCase().replace(' ','-')}`}>{e.employment_status}</span></td><td>{money(e.salary)}</td><td>{new Date(`${String(e.hire_date).slice(0,10)}T00:00:00`).toLocaleDateString('en-GB')}</td>
            <td><div className="actions"><button title="Edit employee" onClick={()=>openEdit(e)}>Edit</button><button className="delete" title="Delete employee" onClick={()=>remove(e)}>Delete</button></div></td>
          </tr>)}</tbody></table></div>
        <div className="table-footer">Showing {employees.length} employee{employees.length===1?'':'s'}</div>
      </section>
      <footer>PeopleDesk · Employee Management System <span>Dockerized full-stack demo</span></footer>
    </section>
    {modal && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal" onSubmit={save}>
      <div className="modal-head"><div><h2>{editing?'Edit employee':'Add employee'}</h2><p>Enter the employee's information below.</p></div><button type="button" className="close" onClick={()=>setModal(false)}>×</button></div>
      <div className="form-grid">
        <Field label="First name" name="first_name" value={form.first_name} onChange={change} required/>
        <Field label="Last name" name="last_name" value={form.last_name} onChange={change} required/>
        <Field label="Work email" name="email" type="email" value={form.email} onChange={change} required/>
        <Field label="Phone" name="phone" value={form.phone} onChange={change}/>
        <Field label="Department" name="department" value={form.department} onChange={change} required/>
        <Field label="Job title" name="job_title" value={form.job_title} onChange={change} required/>
        <Field label="Monthly salary (PKR)" name="salary" type="number" min="0" value={form.salary} onChange={change} required/>
        <Field label="Hire date" name="hire_date" type="date" value={form.hire_date} onChange={change} required/>
        <label className="field"><span>Status</span><select name="employment_status" value={form.employment_status} onChange={change}><option>Active</option><option>On Leave</option><option>Terminated</option></select></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary" onClick={()=>setModal(false)}>Cancel</button><button className="primary" disabled={saving}>{saving?'Saving...':editing?'Save changes':'Create employee'}</button></div>
    </form></div>}
  </main>;
}

function Stat({label,value,icon,note}) { return <div className="stat"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{note}</small></div>; }
function Field({label,...props}) { return <label className="field"><span>{label}</span><input {...props}/></label>; }
