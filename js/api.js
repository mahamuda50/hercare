import { supabase } from './supabase-client.js';

const mapDonor = (row) => ({
  id: row.id,
  name: row.name,
  age: row.age,
  gender: row.gender,
  bloodGroup: row.blood_group,
  phone: row.phone,
  address: row.address,
  lastDonationDate: row.last_donation_date || '',
  isAvailableForEmergency: row.is_available_for_emergency,
  isApproved: row.is_approved,
  createdAt: row.created_at,
});

const mapDoctor = (row) => ({
  id: row.id,
  name: row.name,
  specialist: row.specialist,
  hospital: row.hospital,
  phone: row.phone,
  image: row.image,
  useCentralContact: row.use_central_contact,
});

const mapHospital = (row) => ({
  id: row.id,
  name: row.name,
  address: row.address,
  services: row.services || [],
  phone: row.phone,
  image: row.image,
});

const mapDonationRequest = (row) => ({
  id: row.id,
  fullName: row.full_name,
  mobileNumber: row.mobile_number,
  description: row.description,
  isApproved: row.is_approved,
  createdAt: row.created_at,
});

export async function getDonors() {
  const { data, error } = await supabase.from('donors').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapDonor);
}

export async function getApprovedDonors() {
  const { data, error } = await supabase.from('donors').select('*').eq('is_approved', true).order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapDonor);
}

export async function addDonor(donor) {
  const { error } = await supabase.from('donors').insert({
    name: donor.name,
    age: donor.age,
    gender: donor.gender,
    blood_group: donor.bloodGroup,
    phone: donor.phone,
    address: donor.address,
    last_donation_date: donor.lastDonationDate || null,
    is_available_for_emergency: donor.isAvailableForEmergency,
    is_approved: false,
  });
  if (error) throw error;
}

export async function updateDonor(id, donor) {
  const { error } = await supabase.from('donors').update({
    name: donor.name,
    age: donor.age,
    gender: donor.gender,
    blood_group: donor.bloodGroup,
    phone: donor.phone,
    address: donor.address,
    last_donation_date: donor.lastDonationDate || null,
    is_available_for_emergency: donor.isAvailableForEmergency,
    is_approved: donor.isApproved,
  }).eq('id', id);
  if (error) throw error;
}

export async function deleteDonor(id) {
  const { error } = await supabase.from('donors').delete().eq('id', id);
  if (error) throw error;
}

export async function getDoctors() {
  const { data, error } = await supabase.from('doctors').select('*').order('name');
  if (error) throw error;
  return (data || []).map(mapDoctor);
}

export async function addDoctor(doctor) {
  const { error } = await supabase.from('doctors').insert({
    name: doctor.name,
    specialist: doctor.specialist,
    hospital: doctor.hospital,
    phone: doctor.phone,
    image: doctor.image || null,
    use_central_contact: !!doctor.useCentralContact,
  });
  if (error) throw error;
}

export async function updateDoctor(id, doctor) {
  const { error } = await supabase.from('doctors').update({
    name: doctor.name,
    specialist: doctor.specialist,
    hospital: doctor.hospital,
    phone: doctor.phone,
    image: doctor.image || null,
    use_central_contact: !!doctor.useCentralContact,
  }).eq('id', id);
  if (error) throw error;
}

export async function deleteDoctor(id) {
  const { error } = await supabase.from('doctors').delete().eq('id', id);
  if (error) throw error;
}

export async function getHospitals() {
  const { data, error } = await supabase.from('hospitals').select('*').order('name');
  if (error) throw error;
  return (data || []).map(mapHospital);
}

export async function addHospital(hospital) {
  const { error } = await supabase.from('hospitals').insert({
    name: hospital.name,
    address: hospital.address,
    services: hospital.services,
    phone: hospital.phone,
    image: hospital.image || null,
  });
  if (error) throw error;
}

export async function updateHospital(id, hospital) {
  const { error } = await supabase.from('hospitals').update({
    name: hospital.name,
    address: hospital.address,
    services: hospital.services,
    phone: hospital.phone,
    image: hospital.image || null,
  }).eq('id', id);
  if (error) throw error;
}

export async function deleteHospital(id) {
  const { error } = await supabase.from('hospitals').delete().eq('id', id);
  if (error) throw error;
}

export async function getDonationRequests() {
  const { data, error } = await supabase.from('donation_requests').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapDonationRequest);
}

export async function addDonationRequest(request) {
  const { error } = await supabase.from('donation_requests').insert({
    full_name: request.fullName,
    mobile_number: request.mobileNumber,
    description: request.description,
    is_approved: false,
  });
  if (error) throw error;
}

export async function approveDonationRequest(id) {
  const { error } = await supabase.from('donation_requests').update({ is_approved: true }).eq('id', id);
  if (error) throw error;
}

export async function deleteDonationRequest(id) {
  const { error } = await supabase.from('donation_requests').delete().eq('id', id);
  if (error) throw error;
}

export async function getSettings() {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single();
  if (error) throw error;
  return {
    centralPhone: data.central_phone || '',
    useCentralPhone: data.use_central_phone || false,
  };
}

export async function updateSettings(settings) {
  const { error } = await supabase.from('settings').update({
    central_phone: settings.centralPhone,
    use_central_phone: settings.useCentralPhone,
    updated_at: new Date().toISOString(),
  }).eq('id', 1);
  if (error) throw error;
}

export async function addContactMessage(msg) {
  const { error } = await supabase.from('contact_messages').insert({
    name: msg.name,
    email: msg.email,
    subject: msg.subject,
    message: msg.message,
  });
  if (error) throw error;
}
