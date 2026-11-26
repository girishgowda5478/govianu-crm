import { addDays, toISODate } from '../utils/helpers';

// Demo data only. Project names, people and numbers are illustrative.
// All dates are generated relative to today so the demo always shows
// follow-ups due today, overdue and upcoming.

export const SAMPLE_PROJECTS = [
  {
    id: 'prj_skyline',
    name: 'Govianu Skyline Residences',
    platformId: 'govianu',
    location: 'Whitefield, Bengaluru',
    category: '2 & 3 BHK apartments',
    status: 'Selling',
    priceFrom: 8500000,
    description: 'Mid-rise apartments near the ITPL tech corridor with clubhouse and EV-ready parking.',
  },
  {
    id: 'prj_greenwoods',
    name: 'Govianu Greenwoods Villas',
    platformId: 'govianu',
    location: 'Sarjapur Road, Bengaluru',
    category: 'Independent villas',
    status: 'Pre-launch',
    priceFrom: 21000000,
    description: 'Gated villa community with private gardens; early-bird pricing for pre-launch enquiries.',
  },
  {
    id: 'prj_jv',
    name: 'JV Landowner Programme',
    platformId: 'govianu',
    location: 'North Bengaluru',
    category: 'Joint development',
    status: 'Open',
    priceFrom: null,
    description: 'Landowners partner with Govianu to develop their land and share the built-up area.',
  },
  {
    id: 'prj_cafe',
    name: 'Café Spare-Hours Partnerships',
    platformId: 'pmb',
    location: 'Koramangala, Bengaluru',
    category: 'Revenue-share partnerships',
    status: 'Onboarding',
    priceFrom: null,
    description: 'Cafés earn from idle morning and late-night hours through vetted partner brands.',
  },
  {
    id: 'prj_salon',
    name: 'Salon & Studio Space Sharing',
    platformId: 'pmb',
    location: 'HSR Layout, Bengaluru',
    category: 'Revenue-share partnerships',
    status: 'Onboarding',
    priceFrom: null,
    description: 'Salons and studios share chairs and rooms with independent professionals.',
  },
  {
    id: 'prj_terrace',
    name: 'Terrace & Rooftop Sites',
    platformId: 'rms',
    location: 'Indiranagar, Bengaluru',
    category: 'Dormant space activation',
    status: 'Leasing',
    priceFrom: null,
    description: 'Unused terraces turned into cafés and event spaces; owners keep title and earn a profit share.',
  },
  {
    id: 'prj_godown',
    name: 'Highway Godown Conversions',
    platformId: 'rms',
    location: 'Hoskote, Bengaluru Rural',
    category: 'Dormant space activation',
    status: 'Leasing',
    priceFrom: null,
    description: 'Vacant godowns along NH-75 converted for brands on a zero-rent revenue split.',
  },
  {
    id: 'prj_aframe',
    name: 'A-Frame Nature Retreat',
    platformId: 'nomad',
    location: 'Sakleshpur, Karnataka',
    category: 'Managed holiday homes',
    status: 'Selling',
    priceFrom: 4500000,
    description: 'Owned A-frame cottages in a managed retreat with rental income and personal stays.',
  },
  {
    id: 'prj_coorg',
    name: 'Coorg Coffee Estate Cottages',
    platformId: 'nomad',
    location: 'Madikeri, Coorg',
    category: 'Managed holiday homes',
    status: 'Pre-launch',
    priceFrom: 6200000,
    description: 'Cottages inside a working coffee estate, managed and listed on booking platforms.',
  },
];

// [name, phone, email, projectId, source, status, assignedTo, budget, notes, createdDaysAgo, followUp]
// followUp: [dayOffset, type, note] or null
const LEAD_ROWS = [
  ['Arjun Mehta', '9845012345', 'arjun.mehta@gmail.com', 'prj_skyline', 'Website', 'New', 'Priya Sharma', 9500000, 'Looking for a 3 BHK near his office in ITPL.', 1, [0, 'Call', 'Intro call and share brochure']],
  ['Kavya Hegde', '9902233445', 'kavya.hegde@outlook.com', 'prj_aframe', 'Instagram', 'Interested', 'Ananya Rao', 4800000, 'Wants rental income estimate and personal-stay rules.', 38, [0, 'WhatsApp', 'Send occupancy assumptions']],
  ['Mohammed Irfan', '9886123987', 'irfan.cafe@gmail.com', 'prj_cafe', 'Earnings calculator', 'Contacted', 'Rahul Nair', null, 'Owns a 40-seat café, closed 7–11 am on weekdays.', 4, [1, 'Meeting', 'Visit café to assess morning slots']],
  ['Lakshmi Narayan', '9741188220', 'lakshmi.n@yahoo.com', 'prj_jv', 'Referral', 'Negotiation', 'Vikram Reddy', null, '2.5 acres near Devanahalli. Discussing 60:40 share.', 75, [-2, 'Meeting', 'Share revised JV term sheet']],
  ['Rohan Kapoor', '9811456321', 'rohan.kapoor@gmail.com', 'prj_greenwoods', 'Google Ads', 'Site Visit', 'Priya Sharma', 23000000, 'NRI from Dubai, visiting Bengaluru next month.', 45, [3, 'Site visit', 'Model villa walkthrough']],
  ['Deepa Krishnan', '9945067812', 'deepa.k@gmail.com', 'prj_terrace', 'Website', 'Interested', 'Sneha Iyer', null, '1,800 sq ft terrace on 100 Feet Road, currently unused.', 31, [0, 'Call', 'Explain mandate and profit share']],
  ['Suresh Gowda', '9880765432', 'suresh.gowda@gmail.com', 'prj_godown', 'Walk-in', 'Contacted', 'Rahul Nair', null, '12,000 sq ft godown, vacant for 8 months.', 11, [-4, 'Call', 'Collect ownership documents']],
  ['Neha Agarwal', '9731456789', 'neha.agarwal@gmail.com', 'prj_skyline', 'Facebook', 'Converted', 'Priya Sharma', 8900000, 'Booked 2 BHK, tower B. Loan sanctioned.', 63, null],
  ['Vivek Menon', '9895123456', 'vivek.menon@gmail.com', 'prj_coorg', 'Instagram', 'New', 'Ananya Rao', 6500000, 'Asked about estate tour dates.', 2, [2, 'WhatsApp', 'Share estate tour slots']],
  ['Farah Sheikh', '9820334455', 'farah.salon@gmail.com', 'prj_salon', 'Earnings calculator', 'Interested', 'Sneha Iyer', null, 'Salon with 4 idle chairs on weekdays.', 27, [1, 'Call', 'Walk through partner vetting']],
  ['Prakash Shetty', '9448112233', 'prakash.shetty@gmail.com', 'prj_greenwoods', 'Referral', 'Negotiation', 'Vikram Reddy', 25000000, 'Comparing corner plot vs. park-facing villa.', 52, [0, 'Meeting', 'Final pricing discussion']],
  ['Ishita Bose', '9830987654', 'ishita.bose@gmail.com', 'prj_aframe', 'Google Ads', 'Converted', 'Ananya Rao', 4600000, 'Bought cottage #7. Wants owner dashboard access.', 98, null],
  ['Karthik Subramanian', '9884455667', 'karthik.s@gmail.com', 'prj_skyline', 'Website', 'Lost', 'Rahul Nair', 9000000, 'Chose a ready-to-move flat elsewhere.', 110, null],
  ['Ayesha Khan', '9900778899', 'ayesha.khan@gmail.com', 'prj_cafe', 'WhatsApp', 'Site Visit', 'Rahul Nair', null, 'Two cafés in Koramangala 5th Block.', 34, [-1, 'Site visit', 'Assess kitchen access hours']],
  ['Manoj Kumar', '9739988776', 'manoj.kumar@gmail.com', 'prj_godown', 'Google Ads', 'Interested', 'Vikram Reddy', null, 'Godown with 30 ft frontage on highway.', 58, [4, 'Call', 'Share brand interest list']],
  ['Sanjana Pillai', '9846677889', 'sanjana.p@gmail.com', 'prj_coorg', 'Referral', 'Contacted', 'Ananya Rao', 6200000, 'Interested in two adjoining cottages.', 16, [6, 'Email', 'Send floor plans and pricing']],
  ['Ravi Teja', '9849001122', 'ravi.teja@gmail.com', 'prj_jv', 'Website', 'New', 'Vikram Reddy', null, '1 acre in Doddaballapur, clear title.', 0, [1, 'Call', 'Qualify land and title']],
  ['Pooja Desai', '9822114455', 'pooja.desai@gmail.com', 'prj_salon', 'Instagram', 'Converted', 'Sneha Iyer', null, 'Studio onboarded; two partners placed.', 88, null],
  ['Anil Joshi', '9763322110', 'anil.joshi@gmail.com', 'prj_terrace', 'Walk-in', 'Lost', 'Sneha Iyer', null, 'Society did not approve commercial use.', 130, null],
  ['Meera Iyengar', '9900112244', 'meera.iyengar@gmail.com', 'prj_skyline', 'Google Ads', 'Site Visit', 'Priya Sharma', 10200000, 'Prefers east-facing, high floor.', 47, [2, 'Site visit', 'Show tower C sample flat']],
  ['Siddharth Rao', '9845567890', 'sid.rao@gmail.com', 'prj_greenwoods', 'Website', 'Interested', 'Priya Sharma', 22000000, 'Wants pre-launch payment plan.', 66, [-3, 'Call', 'Send payment plan']],
  ['Nandini Reddy', '9959123400', 'nandini.r@gmail.com', 'prj_aframe', 'WhatsApp', 'Negotiation', 'Ananya Rao', 4500000, 'Asked for discount on two-cottage purchase.', 70, [1, 'Meeting', 'Confirm bundle discount']],
  ['Gaurav Malhotra', '9810022334', 'gaurav.m@gmail.com', 'prj_godown', 'Referral', 'Converted', 'Vikram Reddy', null, 'Site signed; brand fit-out starting.', 112, null],
  ['Tanvi Kulkarni', '9822556677', 'tanvi.k@gmail.com', 'prj_cafe', 'Earnings calculator', 'New', 'Rahul Nair', null, 'Bakery-café, closed Mondays.', 0, [0, 'WhatsApp', 'Share earnings estimate']],
  ['Harish Bhat', '9448899001', 'harish.bhat@gmail.com', 'prj_coorg', 'Facebook', 'Lost', 'Ananya Rao', 6000000, 'Budget changed; may revisit next year.', 150, null],
  ['Shalini Verma', '9717334455', 'shalini.verma@gmail.com', 'prj_skyline', 'Referral', 'Negotiation', 'Priya Sharma', 9800000, 'Negotiating parking and floor-rise charges.', 60, [0, 'Call', 'Revert on floor-rise waiver']],
  ['Abdul Rahman', '9886554433', 'abdul.r@gmail.com', 'prj_terrace', 'Google Ads', 'Site Visit', 'Sneha Iyer', null, 'Rooftop above a 4-storey commercial block.', 29, [5, 'Site visit', 'Structural check with engineer']],
  ['Divya Prasad', '9741234598', 'divya.prasad@gmail.com', 'prj_salon', 'Website', 'Contacted', 'Sneha Iyer', null, 'Yoga studio, free afternoons.', 3, [3, 'Call', 'Explain revenue share']],
  ['Naveen Chandra', '9845098765', 'naveen.c@gmail.com', 'prj_jv', 'Walk-in', 'Converted', 'Vikram Reddy', null, 'JV agreement signed for 1.8 acres.', 160, null],
  ['Rekha Murthy', '9901234567', 'rekha.murthy@gmail.com', 'prj_aframe', 'Website', 'Contacted', 'Ananya Rao', 4500000, 'Asked about management fee and lock-in.', 27, [-1, 'Email', 'Send management agreement draft']],
  ['Aditya Singh', '9811223344', 'aditya.singh@gmail.com', 'prj_greenwoods', 'Instagram', 'New', 'Priya Sharma', 21000000, 'Early-bird enquiry.', 1, [7, 'Call', 'Pre-launch event invite']],
  ['Sunita Jain', '9829012345', 'sunita.jain@gmail.com', 'prj_cafe', 'Referral', 'Converted', 'Rahul Nair', null, 'Café live with breakfast partner.', 145, null],
  ['Kiran Patil', '9764512345', 'kiran.patil@gmail.com', 'prj_godown', 'Website', 'Lost', 'Rahul Nair', null, 'Owner decided to lease directly.', 125, null],
  ['Lavanya Srinivas', '9886001234', 'lavanya.s@gmail.com', 'prj_skyline', 'Website', 'Converted', 'Priya Sharma', 8700000, 'Booked 2 BHK, tower A.', 170, null],
];

const PLATFORM_BY_PROJECT = Object.fromEntries(SAMPLE_PROJECTS.map((p) => [p.id, p.platformId]));

export const buildSampleData = () => {
  const now = new Date();
  const leads = [];
  const followUps = [];

  LEAD_ROWS.forEach((row, i) => {
    const [name, phone, email, projectId, source, status, assignedTo, budget, notes, createdDaysAgo, fu] = row;
    const id = `lead_${String(i + 1).padStart(3, '0')}`;
    const created = addDays(-createdDaysAgo, now);
    created.setHours(9 + (i % 9), (i * 7) % 60, 0, 0);

    leads.push({
      id,
      name,
      phone,
      email,
      projectId,
      platformId: PLATFORM_BY_PROJECT[projectId],
      source,
      status,
      assignedTo,
      budget,
      notes,
      createdAt: created.toISOString(),
      updatedAt: created.toISOString(),
    });

    // A completed first contact for leads that have progressed past "New".
    if (status !== 'New' && createdDaysAgo > 2) {
      followUps.push({
        id: `fu_${id}_a`,
        leadId: id,
        date: toISODate(addDays(-Math.max(1, Math.floor(createdDaysAgo / 2)), now)),
        type: 'Call',
        notes: 'First call done; requirement understood.',
        status: 'Completed',
        createdAt: created.toISOString(),
      });
    }

    if (fu) {
      const [offset, type, note] = fu;
      followUps.push({
        id: `fu_${id}_b`,
        leadId: id,
        date: toISODate(addDays(offset, now)),
        type,
        notes: note,
        status: 'Pending',
        createdAt: created.toISOString(),
      });
    }
  });

  return { leads, followUps, projects: SAMPLE_PROJECTS };
};
