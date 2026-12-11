(()=>{

const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const wkStart=d=>addD(d,-((d.getDay()+6)%7));
const DICT={
en:{f_phone_hint:'10-digit mobile number. We send WhatsApp/SMS updates here.',f_optin:'Send me WhatsApp/SMS updates and reminders',tr_demo:'Demo video',tr_short:'Shortlisted',
demo_title:'Upload your 10-minute demo video',demo_sub:'Record about 10 minutes of you doing the work, for example collecting data or explaining how you would do it. We use it to shortlist people for the role.',
demo_pick:'Choose video',demo_or_link:'Or paste a Google Drive or YouTube link',demo_link_btn:'Save link',demo_uploading:'Uploading… {p}%',demo_done:'Demo video received ({m} min). Thank you!',demo_done_link:'Demo link received. Thank you!',
e_demo_len:'The video is {m} minutes. Please upload a video between {a} and {b} minutes.',e_demo_size:'The file is {s} MB and the limit is {l} MB. Compress it, or paste a Google Drive link instead.',e_demo_type:'Please choose a video file.',e_upload:'Upload failed. Check your internet and try again.',
demo_none:'No demo video yet',demo_watch:'Watch demo',demo_len:'Demo {m} min',demo_link_l:'Demo link',btn_short:'Shortlist',t_short:'{name} shortlisted.',pill_short:'Shortlisted',
ph_title:'Verify your mobile number',ph_sub:'We will send a 6-digit code by SMS to {phone}.',ph_send:'Send code',ph_code:'Code',ph_verify:'Verify',ph_sent:'Code sent.',ph_ok:'Phone verified.',ph_bad:'That code did not work. Try again.',ph_verified:'Verified',
msgs_title:'Messages sent',msgs_sub:'WhatsApp/SMS updates and reminders. The latest 30 are shown.',msgs_none:'No messages yet.',ms_queued:'Waiting',ms_sent:'Sent',ms_failed:'Failed',ms_skipped:'Skipped',th_to:'To',th_msg:'Message',th_time:'Time',
si_title:'Your side income friend',si_sub:'Collect data in your free time, log your hours, and get paid for every approved hour.',si_pill:'Paid every 15 days',si_s1:'Sign in with Google',si_s2:'Add your work and Drive link',si_s3:'Get paid to your UPI or bank',si_img:'Two hands passing cash',si_btn:'Sign in with Google',si_note:'Use the Google account your manager invited, or sign in and apply to join.',signout:'Sign out',
f_email_req:'Google email',e_email:'Enter a valid email.',t_invited:'Invite saved. Ask them to sign in with {email}.',invited_list:'Invited, not signed in yet',btn_uninvite:'Cancel invite',t_uninvited:'Invite cancelled.',
err_load:'Could not load data. Check your connection and refresh.',not_configured:'The app is not set up yet: add the Supabase URL and key in config.js.',
reg_opt:'+ New here? Join the team',reg_title:'Join the team',reg_intro:'Three quick steps. After you send this, your application is checked and you are added to a team.',
st1:'1. About you',st2:'2. How you get paid',st3:'3. Confirm',f_email:'Email (optional)',f_phone_req:'Phone number',f_apply:'Joining as',f_upi:'UPI ID',pay_or:'Or bank account',
f_accname:'Account holder name',f_accno:'Account number',f_ifsc:'IFSC code',pay_hint:'Give a UPI ID, or bank details. Pay is sent here every 15 days.',
f_agree:'My details are correct. I understand I am paid by the hour, only for approved work.',btn_apply:'Send application',e_phone:'Enter a valid phone number.',
e_pay:'Add a valid UPI ID (like name@bank) or full bank details.',e_agree:'Please tick the box to confirm.',t_applied:'Application sent.',
tr_title:'Your joining status',tr_applied:'Application sent',tr_approved:'Approved',tr_team:'Added to a team',tr_start:'Start adding work',
tr_wait_apr:'Your application is being checked. You will see the next step here.',tr_declined:'Your application was not approved. Please contact the owner.',
pill_new:'New application',applied_tag:'(applied)',joiners:'New joiners',joiners_sub:'Check each application, then approve with a team and rate, or decline.',joiners_none:'No new applications.',
as_staff:'Joining as staff',as_manager:'Joining as manager',btn_decline:'Decline',dec_confirm:'Tap again to decline',t_j_ok:'{name} approved.',t_j_no:'{name} declined.',
no_pay_details:'No payment details',m_upi:'UPI ID',bank_l:'Bank',
chip:'Next payday {d} · in {n}',hi_name:'Hi {name}',f_name:'Full name',f_phone:'Phone (optional)',f_area:'Area or city (optional)',btn_register:'Register',t_registered:'You are registered. A manager will add you to a team.',
no_team_yet:'You are not in a team yet. A manager will add you soon. After that you can add your work here.',add_people:'Add people to your team',add_people_sub:'Pick someone who has registered, or add a new person. Set their hourly rate and weekly hours.',
registered_list:'Registered, not in a team',none_registered:'No one is waiting. New people can register from the Staff menu.',registered_on:'Registered {d}',btn_add_team:'Add to my team',add_new:'Add someone new',t_added_team:'{name} added to your team.',
btn_remove:'Remove',rm_confirm:'Tap again to remove',t_removed:'{name} removed from your team.',no_team_label:'Not in a team',p_cycle:'This pay cycle',p_lastcycle:'Last pay cycle',
paynow_title:'Pay now',paynow_sub:'Approved work from finished pay cycles that is not paid yet. Pay is every 15 days: 1st to 15th, and 16th to month end.',paynow_none:'Everyone is paid up for finished cycles.',th_to_pay:'To pay',th_for:'For',
cycles_title:'Pay cycles',cyc_open:'Open, closes {d}. Pay on {p}.',cyc_closed:'Closed. Pay was due {p}.',th_paid_amt:'Paid',th_wait_h:'Waiting check',cyc_note:'{h} still waiting for a manager in this cycle.',
k_cycle:'This pay cycle',k_payday:'paid on {d}',ko_due:'To pay now',ko_due_sub:'from finished cycles',m_phone:'Phone',
brand:'e-khushi HR',view_as:'View as',person:'Person',role_staff:'Staff',role_manager:'Manager',role_owner:'Owner',loading:'Loading…',
note_preview:'Preview: choose a role at the top to see the portal as that person.',
note_saved:'Preview: choose a role at the top to see the portal as that person. Changes are saved.',
note_demo:'Demo: changes stay in this tab only. Choose a role at the top.',
note_slow:'Still loading saved data. What you see may be old.',note_fail:'Can\'t reach saved data right now. Changes may not save.',
add_title:'Add today\'s work',edit_title:'Change this entry',
staff_intro:'Hi {name}. Write how many hours you worked and paste your Google Drive link. Your manager will check it. You get paid for approved hours.',
f_date:'Date',f_hours:'Hours worked',f_project:'Project',f_records:'Records collected',f_link:'Google Drive link',f_note:'Note for your manager',
ph_hours:'e.g. 4.5',ph_project:'e.g. Street survey',ph_records:'e.g. 60',ph_note:'Optional',
btn_submit:'Send to manager',btn_resubmit:'Send again',btn_cancel:'Cancel',
e_date:'Choose a date.',e_future:'Date can\'t be in the future.',e_hours:'Hours must be between 0.25 and 16.',e_project:'Write a project name.',e_link:'Paste the full link. It must start with https://',
t_sent:'Sent. Your manager will check it.',t_resent:'Updated and sent again.',t_notdrive:'Saved. This is not a Google Drive link.',
k_week:'Hours this week',k_of:'of {h} planned',k_month:'Earned this month',k_rate:'approved hours × {r}/hour',k_unpaid:'Approved, not paid yet',
k_fix:'Needs fixing',k_fix_sub:'rejected, fix and send again',k_wait:'Waiting for check',k_wait_sub:'entries',
my_title:'My work',n_total:'{n} total',th_date:'Date',th_project:'Project',th_hours:'Hours',th_records:'Records',th_data:'Data',th_status:'Status',th_pay:'Pay',
h_approved:'{h} approved',btn_fix:'Fix',btn_edit:'Edit',btn_delete:'Delete',del_confirm:'Tap again to delete',t_deleted:'Deleted.',empty_mine:'Nothing added yet.',
s_wait:'Waiting',s_ok:'Approved',s_no:'Rejected',s_paid:'Paid',open_data:'Open data ↗',no_link:'No link',
km_wait:'Waiting for you',km_wait_sub:'{h} worked',km_oldest:', oldest {d}',km_hours:'Team hours approved this week',km_cap:'of {h} capacity',km_rec:'Records approved this week',km_people:'{n} people',
q_title:'Check work',q_intro:'Open the Drive link and check the data. Then approve the hours, or reject and say why. You can approve fewer hours.',
q_logged:'{h} worked',q_records:'{n} records',q_sent:'Sent {t}',q_hours:'Hours to approve',q_note:'Note to {name}',q_note_ph:'Needed if you reject',
btn_approve:'Approve',btn_reject:'Reject',q_empty:'All done. New work from your team will show here.',
team_week:'Team this week',th_person:'Person',th_logged:'Worked',th_approved:'Approved',th_capacity:'Capacity used',no_team:'No one in your team yet.',
recent:'Recently checked',th_who:'Who',th_result:'Result',btn_undo:'Undo',none_checked:'Nothing checked yet.',
t_need_note:'Write a note so they know what to fix.',t_bad_hours:'Hours must be between 0 and 16.',t_approved:'Approved {h} for {name}.',t_rejected:'Sent back to {name}.',t_undo:'Moved back to the list.',
inactive:'(inactive)',nav_overview:'Overview',nav_capacity:'Capacity',nav_payroll:'Payroll',nav_managers:'Managers',nav_team:'Team',nav_settings:'Settings',
o_head:'{n} people working, {p}% of this week\'s capacity used',o_sub:'Numbers below are for {period}{range}. Pay counts only approved hours.',range:' ({a} to {b})',
p_week:'This week',p_lastweek:'Last week',p_month:'This month',p_lastmonth:'Last month',p_all:'All time',period:'Period',
ko_hours:'Approved hours',ko_entries:'{n} entries',ko_pay:'Pay earned',ko_topay:'{m} still to pay',ko_rec:'Records collected',ko_rec_sub:'approved only',ko_wait:'Waiting for managers',ko_wait_sub:'{h}, all dates',
chart:'Hours per week, last 8 weeks',lg_ok:'Approved',lg_wait:'Waiting',
cap_title:'Capacity this week',cap_sub:'Hours worked (waiting or approved) compared to each person\'s weekly plan.',th_manager:'Manager',th_planned:'Planned',th_used:'Used',total:'Total',no_staff:'No active staff. Add people under Team.',
pay_title:'Payroll: {period}',pay_sub:'Approved hours × the rate when they were approved. Click Mark paid after you pay someone.',btn_csv:'Copy as CSV',th_rate:'Rate',th_earned:'Earned',th_unpaid:'Not paid',btn_paid:'Mark paid',settled:'Paid up',no_pay:'No approved hours in this time.',
per_hour:'/h',per_week:'/week',mg_title:'Managers',th_team:'Team',th_waiting:'Waiting',th_oldest:'Oldest waiting',days:'{d} days',day1:'1 day',no_mgr:'No managers yet.',
team_title:'Team',team_sub:'Everyone in the portal, with manager, hourly rate and weekly hours.',btn_add:'Add person',th_name:'Name',th_role:'Role',active:'Active',inactive_p:'Inactive',no_people:'No one yet. Add managers first, then staff.',
set_title:'Settings',currency:'Currency symbol',btn_save:'Save',t_saved:'Saved.',t_set_fail:'Could not save settings.',
t_paid:'Marked {n} entries paid for {name}.',t_csv:'Copied. Paste it into a spreadsheet.',t_csv_fail:'The browser blocked copying.',
m_add:'Add person',m_edit:'Edit {name}',close:'Close',m_name:'Full name',m_role:'Role',r_staff:'Data collection staff',r_manager:'Manager',m_manager:'Manager',no_manager:'No manager',m_rate:'Hourly rate',m_cap:'Hours per week (plan)',m_status:'Status',
e_name:'Write a name.',e_rate:'Set an hourly rate above zero.',t_p_saved:'Saved. The new rate counts for hours approved from now.',t_p_added:'Person added.',
t_noperm:'You can\'t save here.',t_savefail:'Could not save. Try again.',t_delfail:'Could not delete.',
empty_nostaff:'No staff yet. Go to Owner and add people under Team.',empty_nomgr:'No managers yet. Go to Owner and add one under Team.',unknown:'Unknown',hrs:'{v} h'},
hi:{f_phone_hint:'10 अंकों का मोबाइल नंबर। WhatsApp/SMS से जानकारी यहीं भेजेंगे।',f_optin:'मुझे WhatsApp/SMS पर जानकारी और रिमाइंडर भेजें',tr_demo:'डेमो वीडियो',tr_short:'शॉर्टलिस्ट',
demo_title:'अपना 10 मिनट का डेमो वीडियो अपलोड करें',demo_sub:'लगभग 10 मिनट का वीडियो बनाएँ जिसमें आप काम करते दिखें, जैसे डेटा इकट्ठा करना या समझाना कि आप कैसे करेंगे। इससे रोल के लिए शॉर्टलिस्ट किया जाता है।',
demo_pick:'वीडियो चुनें',demo_or_link:'या Google Drive या YouTube लिंक डालें',demo_link_btn:'लिंक सेव करें',demo_uploading:'अपलोड हो रहा है… {p}%',demo_done:'डेमो वीडियो मिल गया ({m} मिनट)। धन्यवाद!',demo_done_link:'डेमो लिंक मिल गया। धन्यवाद!',
e_demo_len:'वीडियो {m} मिनट का है। कृपया {a} से {b} मिनट का वीडियो अपलोड करें।',e_demo_size:'फ़ाइल {s} MB की है और सीमा {l} MB है। इसे छोटा करें या Google Drive लिंक डालें।',e_demo_type:'कृपया वीडियो फ़ाइल चुनें।',e_upload:'अपलोड नहीं हुआ। इंटरनेट जाँचकर फिर कोशिश करें।',
demo_none:'अभी डेमो वीडियो नहीं',demo_watch:'डेमो देखें',demo_len:'डेमो {m} मिनट',demo_link_l:'डेमो लिंक',btn_short:'शॉर्टलिस्ट करें',t_short:'{name} शॉर्टलिस्ट हुए।',pill_short:'शॉर्टलिस्ट',
ph_title:'अपना मोबाइल नंबर वेरिफ़ाई करें',ph_sub:'हम {phone} पर SMS से 6 अंकों का कोड भेजेंगे।',ph_send:'कोड भेजें',ph_code:'कोड',ph_verify:'वेरिफ़ाई करें',ph_sent:'कोड भेज दिया।',ph_ok:'फ़ोन वेरिफ़ाई हो गया।',ph_bad:'यह कोड सही नहीं है। फिर कोशिश करें।',ph_verified:'वेरिफ़ाइड',
msgs_title:'भेजे गए संदेश',msgs_sub:'WhatsApp/SMS जानकारी और रिमाइंडर। आख़िरी 30 दिख रहे हैं।',msgs_none:'अभी कोई संदेश नहीं।',ms_queued:'इंतज़ार',ms_sent:'भेजा',ms_failed:'नहीं गया',ms_skipped:'छोड़ा',th_to:'किसे',th_msg:'संदेश',th_time:'समय',
si_title:'आपका साइड इनकम दोस्त',si_sub:'खाली समय में डेटा इकट्ठा करें, अपने घंटे दर्ज करें, और हर मंज़ूर घंटे का पैसा पाएँ।',si_pill:'हर 15 दिन में भुगतान',si_s1:'Google से साइन इन करें',si_s2:'अपना काम और Drive लिंक जोड़ें',si_s3:'UPI या बैंक में पैसा पाएँ',si_img:'नकद देते हुए दो हाथ',si_btn:'Google से साइन इन करें',si_note:'वही Google खाता इस्तेमाल करें जिससे आपके मैनेजर ने आपको बुलाया है, या साइन इन करके जुड़ने की अर्ज़ी दें।',signout:'साइन आउट',
f_email_req:'Google ईमेल',e_email:'सही ईमेल डालें।',t_invited:'न्योता सेव हो गया। उन्हें {email} से साइन इन करने को कहें।',invited_list:'न्योता भेजा, अभी साइन इन नहीं किया',btn_uninvite:'न्योता रद्द करें',t_uninvited:'न्योता रद्द हुआ।',
err_load:'डेटा लोड नहीं हुआ। इंटरनेट जाँचें और पेज रीफ़्रेश करें।',not_configured:'ऐप अभी सेट नहीं है: config.js में Supabase URL और key डालें।',
reg_opt:'+ नए हैं? टीम से जुड़ें',reg_title:'टीम से जुड़ें',reg_intro:'तीन आसान कदम। भेजने के बाद आपकी अर्ज़ी जाँची जाएगी और आपको टीम में जोड़ा जाएगा।',
st1:'1. आपके बारे में',st2:'2. पैसा कैसे मिलेगा',st3:'3. पुष्टि करें',f_email:'ईमेल (ज़रूरी नहीं)',f_phone_req:'फ़ोन नंबर',f_apply:'किस रूप में जुड़ रहे हैं',f_upi:'UPI ID',pay_or:'या बैंक खाता',
f_accname:'खाताधारक का नाम',f_accno:'खाता नंबर',f_ifsc:'IFSC कोड',pay_hint:'UPI ID या बैंक की जानकारी दें। हर 15 दिन में पैसा यहीं भेजा जाएगा।',
f_agree:'मेरी जानकारी सही है। मैं समझता/समझती हूँ कि पैसा घंटे के हिसाब से, सिर्फ़ मंज़ूर काम का मिलेगा।',btn_apply:'अर्ज़ी भेजें',e_phone:'सही फ़ोन नंबर डालें।',
e_pay:'सही UPI ID (जैसे name@bank) या बैंक की पूरी जानकारी डालें।',e_agree:'पुष्टि के लिए बॉक्स पर टिक करें।',t_applied:'अर्ज़ी भेज दी गई।',
tr_title:'आपके जुड़ने की स्थिति',tr_applied:'अर्ज़ी भेजी',tr_approved:'मंज़ूर',tr_team:'टीम में जोड़ा गया',tr_start:'काम जोड़ना शुरू करें',
tr_wait_apr:'आपकी अर्ज़ी जाँची जा रही है। अगला कदम यहीं दिखेगा।',tr_declined:'आपकी अर्ज़ी मंज़ूर नहीं हुई। कृपया मालिक से संपर्क करें।',
pill_new:'नई अर्ज़ी',applied_tag:'(अर्ज़ी)',joiners:'नए लोग',joiners_sub:'हर अर्ज़ी जाँचें, फिर टीम और दर के साथ मंज़ूर करें, या मना करें।',joiners_none:'कोई नई अर्ज़ी नहीं।',
as_staff:'स्टाफ के रूप में',as_manager:'मैनेजर के रूप में',btn_decline:'मना करें',dec_confirm:'मना करने के लिए फिर दबाएँ',t_j_ok:'{name} मंज़ूर।',t_j_no:'{name} को मना किया।',
no_pay_details:'भुगतान जानकारी नहीं',m_upi:'UPI ID',bank_l:'बैंक',
chip:'अगला भुगतान {d} · {n} में',hi_name:'नमस्ते {name}',f_name:'पूरा नाम',f_phone:'फ़ोन (ज़रूरी नहीं)',f_area:'इलाका या शहर (ज़रूरी नहीं)',btn_register:'रजिस्टर करें',t_registered:'आप रजिस्टर हो गए। मैनेजर आपको टीम में जोड़ेंगे।',
no_team_yet:'आप अभी किसी टीम में नहीं हैं। जल्द ही कोई मैनेजर आपको जोड़ेगा। उसके बाद आप यहाँ अपना काम जोड़ सकेंगे।',add_people:'अपनी टीम में लोग जोड़ें',add_people_sub:'रजिस्टर हुए किसी व्यक्ति को चुनें या नया व्यक्ति जोड़ें। उनकी घंटे की दर और हफ़्ते के घंटे तय करें।',
registered_list:'रजिस्टर हुए, किसी टीम में नहीं',none_registered:'कोई इंतज़ार में नहीं। नए लोग स्टाफ मेन्यू से रजिस्टर कर सकते हैं।',registered_on:'रजिस्टर {d}',btn_add_team:'मेरी टीम में जोड़ें',add_new:'नया व्यक्ति जोड़ें',t_added_team:'{name} आपकी टीम में जोड़े गए।',
btn_remove:'हटाएँ',rm_confirm:'हटाने के लिए फिर दबाएँ',t_removed:'{name} को आपकी टीम से हटाया।',no_team_label:'किसी टीम में नहीं',p_cycle:'इस भुगतान चक्र',p_lastcycle:'पिछले भुगतान चक्र',
paynow_title:'अभी भुगतान करें',paynow_sub:'पूरे हो चुके भुगतान चक्रों का मंज़ूर काम, जिसका भुगतान अभी बाकी है। भुगतान हर 15 दिन में होता है: 1 से 15, और 16 से महीने के आख़िर तक।',paynow_none:'पूरे हुए चक्रों का सबको भुगतान हो चुका है।',th_to_pay:'देना है',th_for:'किस समय का',
cycles_title:'भुगतान चक्र',cyc_open:'चालू है, {d} को बंद होगा। भुगतान {p} को।',cyc_closed:'बंद। भुगतान {p} को देना था।',th_paid_amt:'दे दिया',th_wait_h:'जाँच बाकी',cyc_note:'इस चक्र में {h} अभी मैनेजर की जाँच में हैं।',
k_cycle:'इस भुगतान चक्र में',k_payday:'{d} को भुगतान',ko_due:'अभी देना है',ko_due_sub:'पूरे चक्रों का',m_phone:'फ़ोन',
brand:'e-khushi HR',view_as:'किस रूप में देखें',person:'व्यक्ति',role_staff:'स्टाफ',role_manager:'मैनेजर',role_owner:'मालिक',loading:'लोड हो रहा है…',
note_preview:'प्रीव्यू: ऊपर से रोल चुनें और उस व्यक्ति की तरह पोर्टल देखें।',
note_saved:'प्रीव्यू: ऊपर से रोल चुनें और उस व्यक्ति की तरह पोर्टल देखें। बदलाव सेव होते हैं।',
note_demo:'डेमो: बदलाव सिर्फ़ इसी टैब में रहेंगे। ऊपर से रोल चुनें।',
note_slow:'सेव किया डेटा अभी लोड हो रहा है। दिख रही जानकारी पुरानी हो सकती है।',note_fail:'सेव किया डेटा अभी नहीं मिल रहा। बदलाव शायद सेव न हों।',
add_title:'आज का काम जोड़ें',edit_title:'यह एंट्री बदलें',
staff_intro:'नमस्ते {name}। लिखें कि आपने कितने घंटे काम किया और अपना Google Drive लिंक डालें। आपके मैनेजर इसे जाँचेंगे। मंज़ूर हुए घंटों का पैसा मिलेगा।',
f_date:'तारीख़',f_hours:'काम के घंटे',f_project:'प्रोजेक्ट',f_records:'कितने रिकॉर्ड इकट्ठा किए',f_link:'Google Drive लिंक',f_note:'मैनेजर के लिए नोट',
ph_hours:'जैसे 4.5',ph_project:'जैसे गली सर्वे',ph_records:'जैसे 60',ph_note:'ज़रूरी नहीं',
btn_submit:'मैनेजर को भेजें',btn_resubmit:'फिर से भेजें',btn_cancel:'रद्द करें',
e_date:'तारीख़ चुनें।',e_future:'आगे की तारीख़ नहीं चुन सकते।',e_hours:'घंटे 0.25 से 16 के बीच होने चाहिए।',e_project:'प्रोजेक्ट का नाम लिखें।',e_link:'पूरा लिंक डालें। यह https:// से शुरू होना चाहिए',
t_sent:'भेज दिया। आपके मैनेजर इसे जाँचेंगे।',t_resent:'बदलकर फिर से भेज दिया।',t_notdrive:'सेव हो गया। यह Google Drive लिंक नहीं है।',
k_week:'इस हफ़्ते के घंटे',k_of:'{h} की योजना में से',k_month:'इस महीने की कमाई',k_rate:'मंज़ूर घंटे × {r}/घंटा',k_unpaid:'मंज़ूर, अभी भुगतान बाकी',
k_fix:'सुधार ज़रूरी',k_fix_sub:'नामंज़ूर, सुधारकर फिर भेजें',k_wait:'जाँच बाकी',k_wait_sub:'एंट्री',
my_title:'मेरा काम',n_total:'कुल {n}',th_date:'तारीख़',th_project:'प्रोजेक्ट',th_hours:'घंटे',th_records:'रिकॉर्ड',th_data:'डेटा',th_status:'स्थिति',th_pay:'पैसा',
h_approved:'{h} मंज़ूर',btn_fix:'सुधारें',btn_edit:'बदलें',btn_delete:'हटाएँ',del_confirm:'हटाने के लिए फिर दबाएँ',t_deleted:'हटा दिया।',empty_mine:'अभी कुछ नहीं जोड़ा।',
s_wait:'जाँच बाकी',s_ok:'मंज़ूर',s_no:'नामंज़ूर',s_paid:'भुगतान हो गया',open_data:'डेटा खोलें ↗',no_link:'लिंक नहीं',
km_wait:'आपकी जाँच बाकी',km_wait_sub:'{h} काम',km_oldest:', सबसे पुरानी {d}',km_hours:'इस हफ़्ते टीम के मंज़ूर घंटे',km_cap:'{h} क्षमता में से',km_rec:'इस हफ़्ते मंज़ूर रिकॉर्ड',km_people:'{n} लोग',
q_title:'काम जाँचें',q_intro:'Drive लिंक खोलें और डेटा देखें। फिर घंटे मंज़ूर करें, या नामंज़ूर करके कारण लिखें। आप कम घंटे भी मंज़ूर कर सकते हैं।',
q_logged:'{h} काम',q_records:'{n} रिकॉर्ड',q_sent:'भेजा {t}',q_hours:'मंज़ूर घंटे',q_note:'{name} के लिए नोट',q_note_ph:'नामंज़ूर करने पर ज़रूरी',
btn_approve:'मंज़ूर करें',btn_reject:'नामंज़ूर करें',q_empty:'सब हो गया। टीम का नया काम यहाँ दिखेगा।',
team_week:'इस हफ़्ते टीम',th_person:'व्यक्ति',th_logged:'काम किया',th_approved:'मंज़ूर',th_capacity:'क्षमता उपयोग',no_team:'आपकी टीम में अभी कोई नहीं।',
recent:'हाल में जाँचे गए',th_who:'कौन',th_result:'नतीजा',btn_undo:'वापस लें',none_checked:'अभी कुछ नहीं जाँचा।',
t_need_note:'नोट लिखें ताकि उन्हें पता चले क्या सुधारना है।',t_bad_hours:'घंटे 0 से 16 के बीच होने चाहिए।',t_approved:'{name} के {h} मंज़ूर।',t_rejected:'{name} को वापस भेजा।',t_undo:'सूची में वापस डाला।',
inactive:'(निष्क्रिय)',nav_overview:'सारांश',nav_capacity:'क्षमता',nav_payroll:'भुगतान',nav_managers:'मैनेजर',nav_team:'टीम',nav_settings:'सेटिंग',
o_head:'{n} लोग काम पर, इस हफ़्ते की {p}% क्षमता इस्तेमाल हुई',o_sub:'नीचे के आँकड़े {period}{range} के हैं। पैसा सिर्फ़ मंज़ूर घंटों का गिना जाता है।',range:' ({a} से {b})',
p_week:'इस हफ़्ते',p_lastweek:'पिछले हफ़्ते',p_month:'इस महीने',p_lastmonth:'पिछले महीने',p_all:'शुरू से अब तक',period:'समय',
ko_hours:'मंज़ूर घंटे',ko_entries:'{n} एंट्री',ko_pay:'कुल कमाई',ko_topay:'{m} देना बाकी',ko_rec:'इकट्ठा रिकॉर्ड',ko_rec_sub:'सिर्फ़ मंज़ूर',ko_wait:'मैनेजर की जाँच बाकी',ko_wait_sub:'{h}, सभी तारीख़ें',
chart:'हर हफ़्ते के घंटे, पिछले 8 हफ़्ते',lg_ok:'मंज़ूर',lg_wait:'जाँच बाकी',
cap_title:'इस हफ़्ते की क्षमता',cap_sub:'हर व्यक्ति के काम के घंटे (बाकी या मंज़ूर), उनकी हफ़्ते की योजना के मुकाबले।',th_manager:'मैनेजर',th_planned:'योजना',th_used:'इस्तेमाल',total:'कुल',no_staff:'कोई सक्रिय स्टाफ नहीं। टीम में लोग जोड़ें।',
pay_title:'भुगतान: {period}',pay_sub:'मंज़ूर घंटे × मंज़ूरी के समय की दर। किसी को पैसे देने के बाद "भुगतान हुआ" दबाएँ।',btn_csv:'CSV कॉपी करें',th_rate:'दर',th_earned:'कमाई',th_unpaid:'बाकी',btn_paid:'भुगतान हुआ',settled:'सब चुका दिया',no_pay:'इस समय में कोई मंज़ूर घंटे नहीं।',
per_hour:'/घंटा',per_week:'/हफ़्ता',mg_title:'मैनेजर',th_team:'टीम',th_waiting:'बाकी',th_oldest:'सबसे पुरानी बाकी',days:'{d} दिन',day1:'1 दिन',no_mgr:'अभी कोई मैनेजर नहीं।',
team_title:'टीम',team_sub:'पोर्टल के सभी लोग, उनके मैनेजर, घंटे की दर और हफ़्ते के घंटे।',btn_add:'व्यक्ति जोड़ें',th_name:'नाम',th_role:'रोल',active:'सक्रिय',inactive_p:'निष्क्रिय',no_people:'अभी कोई नहीं। पहले मैनेजर, फिर स्टाफ जोड़ें।',
set_title:'सेटिंग',currency:'मुद्रा चिह्न',btn_save:'सेव करें',t_saved:'सेव हो गया।',t_set_fail:'सेटिंग सेव नहीं हुई।',
t_paid:'{name} की {n} एंट्री का भुगतान दर्ज किया।',t_csv:'कॉपी हो गया। इसे स्प्रेडशीट में पेस्ट करें।',t_csv_fail:'ब्राउज़र ने कॉपी रोक दिया।',
m_add:'व्यक्ति जोड़ें',m_edit:'{name} बदलें',close:'बंद करें',m_name:'पूरा नाम',m_role:'रोल',r_staff:'डेटा इकट्ठा करने वाला स्टाफ',r_manager:'मैनेजर',m_manager:'मैनेजर',no_manager:'कोई मैनेजर नहीं',m_rate:'घंटे की दर',m_cap:'हफ़्ते के घंटे (योजना)',m_status:'स्थिति',
e_name:'नाम लिखें।',e_rate:'घंटे की दर शून्य से ज़्यादा रखें।',t_p_saved:'सेव हो गया। नई दर अब से मंज़ूर होने वाले घंटों पर लगेगी।',t_p_added:'व्यक्ति जोड़ा गया।',
t_noperm:'आप यहाँ सेव नहीं कर सकते।',t_savefail:'सेव नहीं हुआ। फिर कोशिश करें।',t_delfail:'हटाया नहीं जा सका।',
empty_nostaff:'अभी कोई स्टाफ नहीं। मालिक में जाकर टीम में लोग जोड़ें।',empty_nomgr:'अभी कोई मैनेजर नहीं। मालिक में जाकर टीम में जोड़ें।',unknown:'अज्ञात',hrs:'{v} घंटे'}};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//i.test(String(u||''))?String(u):'';
const S={people:[],logs:[],settings:{currency:'₹'},role:'owner',who:'',period:'month',lang:'en',edit:null,drafts:{},note:'',cyc:1,me:null,user:null,pay:{},invites:[],ready:false};
try{const m=JSON.parse(localStorage.getItem('ekh-view')||'{}');if(m.period)S.period=m.period;if(m.lang==='hi')S.lang='hi'}catch(e){}
const remember=()=>{try{localStorage.setItem('ekh-view',JSON.stringify({period:S.period,lang:S.lang}))}catch(e){}};
const t=(k,v={})=>String(DICT[S.lang][k]??DICT.en[k]??k).replace(/\{(\w+)\}/g,(_,x)=>v[x]??'');
const loc=()=>S.lang==='hi'?'hi-IN':undefined;
const cur=()=>String(S.settings.currency||'₹').slice(0,4);
const num=v=>(Math.round(v*100)/100).toLocaleString(loc(),{maximumFractionDigits:2,numberingSystem:'latn'});
const money=v=>cur()+num(v);
const hrs=v=>t('hrs',{v:num(v)});
const fdate=s=>pd(s).toLocaleDateString(loc(),{day:'numeric',month:'short'});
const ndays=d=>d===1?t('day1'):t('days',{d});
const person=id=>S.people.find(p=>p.id===id);
const pname=id=>person(id)?.name||t('unknown');
const first=id=>pname(id).split(' ')[0];
const staff=()=>S.people.filter(p=>p.role==='staff');
const managers=()=>S.people.filter(p=>p.role==='manager');
const liveMgrs=()=>managers().filter(m=>(m.status||'active')==='active');
const pstat=p=>p?.status||'active';
const payInfo=p=>p?.upi?'UPI '+p.upi:p?.bank?.acc?t('bank_l')+' ••'+String(p.bank.acc).slice(-4)+(p.bank.ifsc?' · '+p.bank.ifsc:''):t('no_pay_details');
function tracker(p){const st=pstat(p);if(st==='declined')return`<section class="card"><h1>${esc(t('hi_name',{name:p.name.split(' ')[0]}))}</h1><p class="sub">${t('tr_declined')}</p></section>`;
  const hasDemo=!!(p.demoPath||p.demoLink),invited=st==='active'&&!p.demoAt;
  const steps=invited?(p.role==='manager'?['tr_approved','tr_start']:['tr_approved','tr_team','tr_start']):(p.role==='manager'?['tr_applied','tr_demo','tr_short','tr_approved','tr_start']:['tr_applied','tr_demo','tr_short','tr_approved','tr_team','tr_start']);
  const done=invited?(p.role==='staff'&&!p.managerId?1:steps.length):st==='applied'?(hasDemo?2:1):st==='shortlisted'?3:(p.role==='staff'&&!p.managerId?4:steps.length);
  return`${phoneCard(p)}<section class="card"><h1>${esc(t('hi_name',{name:p.name.split(' ')[0]}))}</h1><p class="sub">${t(st==='active'?'no_team_yet':'tr_wait_apr')}</p>
  <h3 style="margin:18px 0 10px">${t('tr_title')}</h3><ol class="track">${steps.map((k,i)=>`<li class="${i<done?'done':i===done?'now':''}"><i>${i<done?'✓':i+1}</i><span>${t(k)}</span></li>`).join('')}</ol></section>
  ${st==='applied'||st==='shortlisted'?demoCard(p):''}`}
function demoCard(p){const has=p.demoPath||p.demoLink;
  return`<section class="card" id="democard"><h2>${t('demo_title')}</h2><p class="sub">${t('demo_sub')}</p>
  ${has?`<p class="okline">✓ ${p.demoPath?t('demo_done',{m:p.demoSeconds?Math.round(p.demoSeconds/60):'~10'}):t('demo_done_link')}</p>`:''}
  <div class="row" style="margin-top:12px"><label class="btn pri filebtn">${t('demo_pick')}<input type="file" id="demofile" accept="video/*" hidden></label><span id="demoprog" class="small"></span></div>
  <div class="bar" id="demobar" hidden style="margin-top:10px"><i style="width:0"></i></div>
  <div class="err" id="demoerr"></div>
  <p class="small" style="margin:14px 0 6px">${t('demo_or_link')}</p>
  <div class="row"><input id="demolink" type="url" placeholder="https://drive.google.com/…" value="${esc(p.demoLink||'')}" style="flex:1 1 240px"><button class="btn" id="demolinkbtn">${t('demo_link_btn')}</button></div></section>`}
function phoneCard(p){if(!CFG.verifyPhone||!p||p.phoneVerified||!p.phone)return'';
  return`<section class="card" id="phonecard"><h2>${t('ph_title')}</h2><p class="sub">${esc(t('ph_sub',{phone:p.phone}))}</p>
  <div class="row" style="margin-top:12px;align-items:end"><button class="btn pri" id="phsend">${t('ph_send')}</button><label class="mini">${t('ph_code')}<input id="phcode" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><button class="btn" id="phverify">${t('ph_verify')}</button></div><div class="err" id="pherr"></div></section>`}
const demoInfo=p=>p.demoPath?`<button class="btn sm" data-demo="${esc(p.id)}">▶ ${t('demo_watch')}${p.demoSeconds?' · '+Math.round(p.demoSeconds/60)+' min':''}</button>`:p.demoLink&&safeUrl(p.demoLink)?`<a class="btn sm" href="${esc(safeUrl(p.demoLink))}" target="_blank" rel="noopener">▶ ${t('demo_link_l')}</a>`:`<span class="small">${t('demo_none')}</span>`;
const ah=l=>l.status==='approved'?Number(l.approvedHours??l.hours)||0:0;
const amt=l=>ah(l)*(Number(l.rate??person(l.staffId)?.rate)||0);
const inR=(l,[a,b])=>l.date>=a&&l.date<=b;
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const thisWeek=()=>{const s=wkStart(today());return[ymd(s),ymd(addD(s,6))]};
function period(p){const d=today(),w=wkStart(d);
  if(p==='week')return[ymd(w),ymd(addD(w,6))];
  if(p==='lastweek')return[ymd(addD(w,-7)),ymd(addD(w,-1))];
  if(p==='month')return[ymd(new Date(d.getFullYear(),d.getMonth(),1)),ymd(new Date(d.getFullYear(),d.getMonth()+1,0))];
  if(p==='lastmonth')return[ymd(new Date(d.getFullYear(),d.getMonth()-1,1)),ymd(new Date(d.getFullYear(),d.getMonth(),0))];
  if(p==='cycle')return cycleOf(d);
  if(p==='lastcycle')return cycleBack(1);
  return['0000-00-00','9999-99-99']}
/* Pay is every 15 days: 1st-15th and 16th-month end. Payday is the day after a cycle closes. */
function cycleOf(d){const y=d.getFullYear(),m=d.getMonth();return d.getDate()<=15?[ymd(new Date(y,m,1)),ymd(new Date(y,m,15))]:[ymd(new Date(y,m,16)),ymd(new Date(y,m+1,0))]}
function cycleBack(n){let c=cycleOf(today());for(let i=0;i<n;i++)c=cycleOf(addD(pd(c[0]),-1));return c}
const payday=c=>ymd(addD(pd(c[1]),1));
const cycLabel=c=>fdate(c[0])+' – '+fdate(c[1]);
const mgrName=id=>id&&person(id)?pname(id):t('no_team_label');
const PERIODS=['week','cycle','lastcycle','month','all'];
const PL=k=>t('p_'+k);
let tt;const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)};
const nid=()=>crypto.randomUUID();
const normPhone=p=>{const raw=String(p||'').replace(/[^0-9+]/g,''),d=raw.replace(/\D/g,'');if(/^[6-9]\d{9}$/.test(d))return'+91'+d;if(/^0[6-9]\d{9}$/.test(d))return'+91'+d.slice(1);return raw.startsWith('+')?raw:(d.length>10?'+'+d:raw)};

const CFG={verifyPhone:false,demoMinMinutes:8,demoMaxMinutes:12,maxVideoMB:50,...(window.EKH_CONFIG||{})};
const sb=window.EKH_CONFIG&&window.supabase&&!/YOUR-/.test(window.EKH_CONFIG.supabaseUrl)?window.supabase.createClient(window.EKH_CONFIG.supabaseUrl,window.EKH_CONFIG.supabaseAnonKey):null;
const errMsg=e=>{const m=String(e?.message||'');return/row-level security|permission denied|Not allowed/i.test(m)?t('t_noperm'):m&&m.length<140?m:t('t_savefail')};
async function put(col,id,data){
  let r;
  if(col==='logs'){const row={date:data.date,hours:data.hours,project:data.project,items:data.items??0,link:data.link,note:data.note||'',status:data.status,approved_hours:data.approvedHours??null,review_note:data.reviewNote||'',paid:!!data.paid};
    r=S.logs.some(l=>l.id===id)?await sb.from('work_logs').update(row).eq('id',id):await sb.from('work_logs').insert({...row,id,staff_id:S.me.id});}
  else{const row={name:data.name,phone:data.phone||'',area:data.area||'',role:data.role,status:data.status||'active',manager_id:data.managerId||null,rate:Number(data.rate)||0,capacity:Number(data.capacity)||0,active:data.active!==false};
    r=await sb.from('profiles').update(row).eq('id',id);
    if(!r.error&&data.upi!==undefined&&(S.me.role==='owner'||id===S.me.id)&&data.upi!==(person(id)?.upi||''))r=await sb.from('payment_details').upsert({profile_id:id,upi:data.upi},{onConflict:'profile_id'});}
  if(r.error){toast(errMsg(r.error));return false}
  await refresh();return true}
async function del(col,id){const r=await sb.from('work_logs').delete().eq('id',id);if(r.error){toast(errMsg(r.error));return false}await refresh();return true}
async function invite(rec){const r=await sb.from('invites').insert(rec);if(r.error){toast(errMsg(r.error));return false}toast(t('t_invited',{email:rec.email}));await refresh();return true}
async function fetchAll(table,order){let out=[],from=0;for(;;){const r=await sb.from(table).select('*').order(order).range(from,from+999);if(r.error)throw r.error;out=out.concat(r.data);if(r.data.length<1000)break;from+=1000}return out}
async function refresh(){
  try{const uid=S.user.id;
    const [pr,lg,st,pay,inv]=await Promise.all([fetchAll('profiles','created_at'),fetchAll('work_logs','date'),sb.from('settings').select('currency').maybeSingle(),fetchAll('payment_details','profile_id'),sb.from('invites').select('*').order('created_at')]);
    S.pay={};for(const p of pay)S.pay[p.profile_id]=p;
    S.people=pr.map(r=>{const p=S.pay[r.id];return{id:r.id,name:r.name,phone:r.phone,email:r.email,area:r.area,role:r.role,status:r.status,managerId:r.manager_id||'',rate:Number(r.rate),capacity:Number(r.capacity),active:r.active,registeredAt:r.created_at,lang:r.lang,msgOptIn:r.msg_opt_in,phoneVerified:r.phone_verified,demoPath:r.demo_path||'',demoLink:r.demo_link||'',demoSeconds:r.demo_seconds,demoAt:r.demo_at||'',
      upi:p?.upi||'',bank:p?.bank_acc?{name:p.bank_name,acc:p.bank_acc,ifsc:p.bank_ifsc}:null}});
    S.logs=lg.map(r=>({id:r.id,staffId:r.staff_id,date:r.date,hours:Number(r.hours),project:r.project,items:r.items,link:r.link,note:r.note,status:r.status,approvedHours:r.approved_hours==null?undefined:Number(r.approved_hours),
      rate:r.rate==null?undefined:Number(r.rate),reviewNote:r.review_note,reviewedBy:r.reviewed_by||'',reviewedAt:r.reviewed_at||'',submittedAt:r.submitted_at,paid:r.paid,paidAt:r.paid_at||''}));
    if(st.data)S.settings={currency:st.data.currency};S.invites=inv.data||[];
    S.me=S.people.find(p=>p.id===uid)||null;
    if(S.me?.role==='owner'){const ob=await sb.from('outbox').select('id,profile_id,phone,kind,body,status,error,created_at').order('created_at',{ascending:false}).limit(30);S.outbox=ob.data||[]}
    if(S.me&&S.me.lang!==S.lang&&!S.langSynced){S.langSynced=true;sb.from('profiles').update({lang:S.lang}).eq('id',uid).then(()=>{})}S.role=S.me?.role||'staff';S.who=S.me?S.me.id:'__new';S.note='';S.ready=true;
  }catch(e){S.note='err_load'}
  render()}
const strip=o=>{const{id,...r}=o;return r};
const patch=(l,ch)=>put('logs',l.id,{...strip(l),...ch});

const status=l=>l.status==='approved'&&l.paid?`<span class="pill paid">${t('s_paid')}</span>`:`<span class="pill ${esc(l.status)}">${t(l.status==='pending'?'s_wait':l.status==='approved'?'s_ok':'s_no')}</span>`;
const link=l=>{const u=safeUrl(l.link);return u?`<a href="${esc(u)}" target="_blank" rel="noopener">${t('open_data')}</a>`:`<span class="small">${t('no_link')}</span>`};
const bar=(v,cap)=>{const p=cap?v/cap*100:0;return`<div class="bar" title="${Math.round(p)}%"><i class="${p>100?'over':''}" style="width:${Math.min(p,100)}%"></i></div>`};

function applyStatic(){
  document.documentElement.lang=S.lang;document.title=t('brand');
  document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
  document.querySelectorAll('[data-ta]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.ta)));
  const L=$('#lang');L.textContent=S.lang==='hi'?'English':'हिंदी';L.lang=S.lang==='hi'?'en':'hi';L.setAttribute('aria-label',S.lang==='hi'?'Switch to English':'हिंदी में देखें');
  $('#note').textContent=S.note?t(S.note):'';$('#note').hidden=!S.note;$('#out').hidden=!S.user;
}
function header(){
  const c=cycleOf(today());$('#chip').textContent=t('chip',{d:fdate(payday(c)),n:ndays(Math.round((pd(payday(c))-today())/864e5))});
  $('#me').textContent=S.me?S.me.name+' · '+t('role_'+S.me.role):'';
}
let lastKey='';
function render(){
  if(!PERIODS.includes(S.period))S.period='cycle';applyStatic();header();const app=$('#app');
  if(!sb){app.innerHTML=`<div class="card empty">${t('not_configured')}</div>`;return}
  if(!S.user){lastKey='signin|'+S.lang;app.innerHTML=signinHtml();return}
  if(!S.ready){app.innerHTML=`<div class="card empty">${S.note?t(S.note):t('loading')}</div>`;lastKey='';return}
  if(!S.me){const k='reg|'+S.lang;if(k!==lastKey){lastKey=k;app.innerHTML=regShell();bindReg()}return}
  const key=S.role+'|'+S.who+'|'+S.lang+'|'+(person(S.who)?.managerId?1:0)+pstat(person(S.who));
  if(key!==lastKey){const keep=S.role==='staff'&&lastKey.startsWith(S.role+'|'+S.who+'|')?formState():null;lastKey=key;S.edit=keep?.edit??null;
    app.innerHTML=S.role==='staff'?staffShell():'<div id="dyn" style="display:grid;gap:22px"></div>';if(S.role==='staff')bindStaffForm(keep)}
  const dyn=$('#dyn');if(!dyn)return;
  if(S.role==='staff'&&!person(S.who)){app.innerHTML=`<div class="card empty">${t('empty_nostaff')}</div>`;lastKey='';return}
  if(S.role==='manager'&&!person(S.who)){app.innerHTML=`<div class="card empty">${t('empty_nomgr')}</div>`;lastKey='';return}
  if(S.role==='manager'&&pstat(person(S.who))!=='active'){dyn.innerHTML=tracker(person(S.who));return}
  dyn.innerHTML=(pstat(S.me)==='active'?phoneCard(S.me):'')+(S.role==='staff'?staffView():S.role==='manager'?managerView():ownerView());
}

/* ---------- Staff ---------- */
function signinHtml(){return`<section class="hero">
  <div class="hero-copy"><span class="pill-y">${t('si_pill')}</span><h1>${t('si_title')}</h1><p class="hero-sub">${t('si_sub')}</p>
  <ol class="steps">${['si_s1','si_s2','si_s3'].map((k,i)=>`<li><i>${i+1}</i>${t(k)}</li>`).join('')}</ol>
  <button class="btn big gbtn" id="signin"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>${t('si_btn')}</button>
  <p class="hero-note">${t('si_note')}</p></div>
  <div class="hero-art"><img src="assets/side-income.webp" width="780" height="640" alt="${t('si_img')}"></div></section>`}
function regShell(){return`<section class="card"><div class="head"><div><h1>${t('reg_title')}</h1><p class="sub">${t('reg_intro')}</p></div></div>
  <form class="grid" id="rform" novalidate>
   <h3 class="wide step">${t('st1')}</h3>
   <label class="wide">${t('f_name')}<input name="name" maxlength="80" required autocomplete="name" value="${esc(S.user?.user_metadata?.full_name||S.user?.user_metadata?.name||'')}"></label>
   <label>${t('f_phone_req')}<input name="phone" type="tel" maxlength="16" required autocomplete="tel" inputmode="tel" placeholder="98xxxxxxxx" aria-describedby="phhint"><span class="small" id="phhint">${t('f_phone_hint')}</span></label>
   <label>${t('f_email_req')}<input name="email" type="email" value="${esc(S.user?.email||'')}" readonly></label>
   <label>${t('f_area')}<input name="area" maxlength="60"></label>
   <label>${t('f_apply')}<select name="role"><option value="staff">${t('r_staff')}</option><option value="manager">${t('r_manager')}</option></select></label>
   <h3 class="wide step">${t('st2')}</h3><p class="wide small" style="margin:-6px 0 0">${t('pay_hint')}</p>
   <label class="wide">${t('f_upi')}<input name="upi" maxlength="60" placeholder="name@okbank" autocapitalize="off"></label>
   <p class="wide small" style="margin:0">${t('pay_or')}</p>
   <label>${t('f_accname')}<input name="accName" maxlength="80"></label>
   <label>${t('f_accno')}<input name="accNo" maxlength="18" inputmode="numeric"></label>
   <label>${t('f_ifsc')}<input name="ifsc" maxlength="11" autocapitalize="characters" placeholder="SBIN0001234"></label>
   <h3 class="wide step">${t('st3')}</h3>
   <label class="wide check"><input type="checkbox" name="optin" value="1" checked><span>${t('f_optin')}</span></label>
   <label class="wide check"><input type="checkbox" name="agree" value="1"><span>${t('f_agree')}</span></label>
   <div class="err wide" id="rerr"></div>
   <div class="row wide"><button class="btn pri" type="submit">${t('btn_apply')}</button></div></form></section>`}
function bindReg(){const f=$('#rform');f.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));const er=$('#rerr');
  if(!v.name.trim())return er.textContent=t('e_name');
  const ph=normPhone(v.phone);if(!/^\+[1-9][0-9]{7,14}$/.test(ph))return er.textContent=t('e_phone');
  const upi=v.upi.trim(),acc=v.accNo.replace(/\s/g,''),ifsc=v.ifsc.trim().toUpperCase();
  const upiOk=/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(upi),bankOk=v.accName.trim()&&/^\d{6,18}$/.test(acc)&&/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
  if(!upiOk&&!bankOk)return er.textContent=t('e_pay');
  if(!v.agree)return er.textContent=t('e_agree');
  const btn=f.querySelector('button[type=submit]');btn.disabled=true;
  let r=await sb.from('profiles').insert({id:S.user.id,name:v.name.trim(),phone:ph,area:v.area.trim(),role:v.role==='manager'?'manager':'staff',lang:S.lang,msg_opt_in:!!v.optin});
  if(!r.error)r=await sb.from('payment_details').upsert({profile_id:S.user.id,upi:upiOk?upi:'',bank_name:bankOk?v.accName.trim():'',bank_acc:bankOk?acc:'',bank_ifsc:bankOk?ifsc:''},{onConflict:'profile_id'});
  btn.disabled=false;if(r.error)return er.textContent=errMsg(r.error);
  toast(t('t_applied'));lastKey='';await refresh()}}
function staffShell(){const p=person(S.who);if(!p)return'<div id="dyn"></div>';
  if(!p.managerId||pstat(p)!=='active')return tracker(p)+'<div id="dyn" style="display:grid;gap:22px"></div>';
  return`<section class="card"><div class="head"><div><h1 id="fh">${t('add_title')}</h1><p class="sub">${esc(t('staff_intro',{name:p.name.split(' ')[0]}))}</p></div></div>
  <form class="grid" id="lform" novalidate>
   <label>${t('f_date')}<input type="date" name="date" required></label>
   <label>${t('f_hours')}<input type="number" name="hours" min="0.25" max="16" step="0.25" inputmode="decimal" required placeholder="${t('ph_hours')}"></label>
   <label>${t('f_project')}<input name="project" list="projs" maxlength="80" required placeholder="${t('ph_project')}"></label>
   <label>${t('f_records')}<input type="number" name="items" min="0" step="1" inputmode="numeric" placeholder="${t('ph_records')}"></label>
   <label class="wide">${t('f_link')}<input type="url" name="link" required placeholder="https://drive.google.com/drive/folders/…"></label>
   <label class="wide">${t('f_note')}<textarea name="note" maxlength="500" placeholder="${t('ph_note')}"></textarea></label>
   <div class="err wide" id="lerr"></div>
   <div class="row wide"><button class="btn pri" type="submit" id="lsub">${t('btn_submit')}</button><button class="btn ghost" type="button" id="lcancel" hidden>${t('btn_cancel')}</button></div>
   <datalist id="projs"></datalist>
  </form></section><div id="dyn" style="display:grid;gap:22px"></div>`}
function formState(){const f=$('#lform');if(!f)return null;const v={};for(const n of['date','hours','project','items','link','note'])v[n]=f.elements[n].value;return{v,edit:S.edit}}
function setEditing(on){$('#lsub').textContent=t(on?'btn_resubmit':'btn_submit');$('#lcancel').hidden=!on;$('#fh').textContent=t(on?'edit_title':'add_title')}
function resetForm(){const f=$('#lform');if(!f)return;f.reset();f.elements.date.value=ymd(today());S.edit=null;setEditing(false);$('#lerr').textContent=''}
function bindStaffForm(keep){const f=$('#lform');if(!f)return;resetForm();
  if(keep){for(const n in keep.v)f.elements[n].value=keep.v[n];S.edit=keep.edit;setEditing(!!keep.edit)}
  $('#lcancel').onclick=resetForm;
  f.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));const er=$('#lerr');
    const h=Number(v.hours);
    if(!v.date)return er.textContent=t('e_date');
    if(v.date>ymd(today()))return er.textContent=t('e_future');
    if(!(h>=0.25&&h<=16))return er.textContent=t('e_hours');
    if(!v.project.trim())return er.textContent=t('e_project');
    if(!/^https:\/\/\S+$/i.test(v.link.trim()))return er.textContent=t('e_link');
    const old=S.edit?S.logs.find(l=>l.id===S.edit):null;
    const rec={...(old?strip(old):{}),staffId:S.who,date:v.date,hours:h,project:v.project.trim(),items:Math.max(0,Math.round(Number(v.items)||0)),link:v.link.trim(),note:v.note.trim(),
      status:'pending',submittedAt:new Date().toISOString(),paid:false,reviewNote:old?.reviewNote||''};
    delete rec.approvedHours;delete rec.reviewedAt;delete rec.reviewedBy;delete rec.rate;
    $('#lsub').disabled=true;const ok=await put('logs',old?old.id:nid('l'),rec);$('#lsub').disabled=false;
    if(ok){resetForm();toast(!/drive\.google\.com|docs\.google\.com/i.test(rec.link)?t('t_notdrive'):t(old?'t_resent':'t_sent'))}}}
function staffView(){const p=person(S.who);const mine=S.logs.filter(l=>l.staffId===p.id).sort((a,b)=>b.date.localeCompare(a.date)||String(b.submittedAt).localeCompare(String(a.submittedAt)));
  const w=thisWeek(),cyc=cycleOf(today());const wk=mine.filter(l=>inR(l,w)&&l.status!=='rejected');
  const unpaid=mine.filter(l=>l.status==='approved'&&!l.paid),pend=mine.filter(l=>l.status==='pending'),rej=mine.filter(l=>l.status==='rejected');
  const dl=$('#projs');if(dl)dl.innerHTML=[...new Set(S.logs.map(l=>l.project))].map(x=>`<option value="${esc(x)}">`).join('');
  return`<div class="kpis">
   <div class="kpi"><span>${t('k_week')}</span><b>${hrs(sum(wk,l=>Number(l.hours)||0))}</b><span>${t('k_of',{h:hrs(p.capacity||0)})}</span></div>
   <div class="kpi"><span>${t('k_cycle')} (${cycLabel(cyc)})</span><b>${money(sum(mine.filter(l=>inR(l,cyc)),amt))}</b><span>${t('k_payday',{d:fdate(payday(cyc))})} · ${t('k_rate',{r:money(p.rate||0)})}</span></div>
   <div class="kpi"><span>${t('k_unpaid')}</span><b>${money(sum(unpaid,amt))}</b><span>${hrs(sum(unpaid,ah))}</span></div>
   <div class="kpi ${rej.length?'hot':''}"><span>${t(rej.length?'k_fix':'k_wait')}</span><b>${rej.length||pend.length}</b><span>${t(rej.length?'k_fix_sub':'k_wait_sub')}</span></div></div>
  <section class="card"><div class="head"><h2>${t('my_title')}</h2><span class="small">${t('n_total',{n:mine.length})}</span></div>
  ${mine.length?`<table class="stack"><thead><tr><th>${t('th_date')}</th><th>${t('th_project')}</th><th class="n">${t('th_hours')}</th><th class="n">${t('th_records')}</th><th>${t('th_data')}</th><th>${t('th_status')}</th><th class="n">${t('th_pay')}</th><th></th></tr></thead><tbody>
  ${mine.map(l=>`<tr><td>${fdate(l.date)}</td><td>${esc(l.project)}${l.note?`<div class="small">${esc(l.note)}</div>`:''}</td>
   <td class="n">${hrs(l.hours)}${l.status==='approved'&&ah(l)!==Number(l.hours)?`<div class="small">${t('h_approved',{h:hrs(ah(l))})}</div>`:''}</td><td class="n">${esc(l.items??0)}</td><td>${link(l)}</td>
   <td>${status(l)}${l.reviewNote?`<div class="small">${esc(pname(l.reviewedBy))}: ${esc(l.reviewNote)}</div>`:''}</td><td class="n">${l.status==='approved'?money(amt(l)):'–'}</td>
   <td class="n">${l.status!=='approved'?`<button class="btn sm" data-edit="${esc(l.id)}">${t(l.status==='rejected'?'btn_fix':'btn_edit')}</button>`:''}${l.status==='pending'?` <button class="btn sm ghost" data-del="${esc(l.id)}">${t('btn_delete')}</button>`:''}</td></tr>`).join('')}
  </tbody></table>`:`<div class="empty">${t('empty_mine')}</div>`}</section>`}

/* ---------- Manager ---------- */
function managerView(){const m=person(S.who);const team=staff().filter(s=>s.managerId===m.id);const ids=new Set(team.map(s=>s.id));
  const tl=S.logs.filter(l=>ids.has(l.staffId));const q=tl.filter(l=>l.status==='pending').sort((a,b)=>a.date.localeCompare(b.date));
  const w=thisWeek();const done=tl.filter(l=>l.status!=='pending'&&l.reviewedAt).sort((a,b)=>String(b.reviewedAt).localeCompare(String(a.reviewedAt))).slice(0,12);
  const oldest=q.length?Math.round((today()-pd(q[0].date))/864e5):0;
  return`<div class="kpis">
   <div class="kpi ${q.length?'hot':''}"><span>${t('km_wait')}</span><b>${q.length}</b><span>${t('km_wait_sub',{h:hrs(sum(q,l=>Number(l.hours)||0))})}${q.length?t('km_oldest',{d:ndays(oldest)}):''}</span></div>
   <div class="kpi"><span>${t('km_hours')}</span><b>${hrs(sum(tl.filter(l=>inR(l,w)),ah))}</b><span>${t('km_cap',{h:hrs(sum(team.filter(s=>s.active!==false),s=>Number(s.capacity)||0))})}</span></div>
   <div class="kpi"><span>${t('km_rec')}</span><b>${num(sum(tl.filter(l=>inR(l,w)&&l.status==='approved'),l=>Number(l.items)||0))}</b><span>${t('km_people',{n:team.length})}</span></div></div>
  <section class="card"><div class="head"><div><h1>${t('q_title')}</h1><p class="sub">${t('q_intro')}</p></div></div>
  ${q.length?`<div class="queue">${q.map(l=>{const d=S.drafts[l.id]||{};return`<div class="qi"><div class="row" style="justify-content:space-between"><h3>${esc(pname(l.staffId))} · ${esc(l.project)}</h3>${link(l)}</div>
   <div class="meta"><span>${fdate(l.date)}</span><span>${t('q_logged',{h:hrs(l.hours)})}</span><span>${t('q_records',{n:esc(l.items??0)})}</span><span>${t('q_sent',{t:new Date(l.submittedAt).toLocaleString(loc(),{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})})}</span></div>
   ${l.note?`<div class="small">“${esc(l.note)}”</div>`:''}
   <div class="act"><label>${t('q_hours')}<input type="number" min="0" max="16" step="0.25" data-dh="${esc(l.id)}" value="${esc(d.h??l.hours)}"></label>
   <label>${esc(t('q_note',{name:first(l.staffId)}))}<input data-dn="${esc(l.id)}" value="${esc(d.n||'')}" maxlength="300" placeholder="${t('q_note_ph')}"></label>
   <button class="btn pri" data-ok="${esc(l.id)}">${t('btn_approve')}</button><button class="btn" data-no="${esc(l.id)}">${t('btn_reject')}</button></div></div>`}).join('')}</div>`:`<div class="empty">${t('q_empty')}</div>`}</section>
  <div class="two"><section class="card"><div class="head"><h2>${t('team_week')}</h2></div>
  ${team.length?`<table class="stack"><thead><tr><th>${t('th_person')}</th><th class="n">${t('th_logged')}</th><th class="n">${t('th_approved')}</th><th>${t('th_capacity')}</th><th></th></tr></thead><tbody>${team.map(s=>{const sl=tl.filter(l=>l.staffId===s.id&&inR(l,w)&&l.status!=='rejected');const lg=sum(sl,l=>Number(l.hours)||0);
   return`<tr><td>${esc(s.name)}${s.active===false?` <span class="small">${t('inactive')}</span>`:''}</td><td class="n">${hrs(lg)}</td><td class="n">${hrs(sum(sl,ah))}</td><td>${bar(lg,s.capacity)}<div class="small">${hrs(lg)} / ${hrs(s.capacity||0)}</div></td><td class="n"><button class="btn sm ghost" data-rm="${esc(s.id)}">${t('btn_remove')}</button></td></tr>`}).join('')}</tbody></table>`:`<div class="empty">${t('no_team')}</div>`}</section>
  <section class="card"><div class="head"><h2>${t('recent')}</h2></div>${done.length?`<table class="stack"><thead><tr><th>${t('th_who')}</th><th>${t('th_date')}</th><th class="n">${t('th_hours')}</th><th>${t('th_result')}</th><th></th></tr></thead><tbody>${done.map(l=>`<tr><td>${esc(pname(l.staffId))}</td><td>${fdate(l.date)}</td><td class="n">${hrs(l.status==='approved'?ah(l):l.hours)}</td><td>${status(l)}</td><td class="n">${l.paid?'':`<button class="btn sm ghost" data-undo="${esc(l.id)}">${t('btn_undo')}</button>`}</td></tr>`).join('')}</tbody></table>`:`<div class="empty">${t('none_checked')}</div>`}</section></div>
  ${addTeamView()}`}
const dv=k=>esc(S.drafts['_'+k]??'');
function addTeamView(){const pool=staff().filter(s=>!s.managerId&&s.active!==false&&pstat(s)!=='declined').sort((a,b)=>String(b.registeredAt||'').localeCompare(String(a.registeredAt||'')));
  const nums=numsHtml;
  return addTeamHtml(pool,nums)}
function numsHtml(id){return`<label class="mini">${t('m_rate')} (${esc(cur())})<input type="number" min="0" step="0.01" inputmode="decimal" data-dk="rate-${esc(id)}" value="${dv('rate-'+id)}"></label><label class="mini">${t('m_cap')}<input type="number" min="0" max="80" step="0.5" inputmode="decimal" data-dk="cap-${esc(id)}" value="${dv('cap-'+id)}"></label>`}
function addTeamHtml(pool,nums){
  return`<section class="card" id="addteam"><div class="head"><div><h2>${t('add_people')}</h2><p class="sub">${t('add_people_sub')}</p></div></div>
  <div class="two"><div style="display:grid;gap:12px;align-content:start"><h3>${t('registered_list')}</h3>
  ${pool.length?pool.map(p=>`<div class="qi"><div class="row" style="justify-content:space-between"><h3>${esc(p.name)}</h3>${pstat(p)==='applied'?`<span class="pill pending">${t('pill_new')}</span>`:pstat(p)==='shortlisted'?`<span class="pill approved">${t('pill_short')}</span>`:''}</div><div>${demoInfo(p)}</div><div class="meta"><span>${esc(payInfo(p))}</span>${p.phone?`<span>${esc(p.phone)}</span>`:''}${p.area?`<span>${esc(p.area)}</span>`:''}${p.registeredAt?`<span>${t('registered_on',{d:new Date(p.registeredAt).toLocaleDateString(loc(),{day:'numeric',month:'short'})})}</span>`:''}</div>
   <div class="row" style="align-items:end">${nums(p.id)}<button class="btn pri" data-addteam="${esc(p.id)}">${t('btn_add_team')}</button>${pstat(p)==='applied'?`<button class="btn" data-short="${esc(p.id)}">${t('btn_short')}</button>`:''}${pstat(p)!=='active'?`<button class="btn ghost" data-jdecline="${esc(p.id)}">${t('btn_decline')}</button>`:''}</div></div>`).join(''):`<div class="empty">${t('none_registered')}</div>`}</div>
  <div style="display:grid;gap:12px;align-content:start"><h3>${t('add_new')}</h3><div class="qi">
   <label>${t('f_name')}<input data-dk="new-name" maxlength="80" value="${dv('new-name')}"></label>
   <label>${t('f_email_req')}<input data-dk="new-email" type="email" maxlength="80" value="${dv('new-email')}" autocapitalize="off"></label>
   <label>${t('f_phone')}<input data-dk="new-phone" type="tel" maxlength="20" value="${dv('new-phone')}"></label>
   <div class="row" style="align-items:end">${nums('new')}</div>
   <div class="err" id="nerr"></div><div><button class="btn pri" id="addnew">${t('btn_add_team')}</button></div></div>${invitesHtml(S.invites)}</div></div></section>`}
function invitesHtml(list){return list.length?`<div class="qi"><h3>${t('invited_list')}</h3>${list.map(i=>`<div class="row" style="justify-content:space-between"><span>${esc(i.name||i.email)}<span class="small"> · ${esc(i.email)}${i.rate?' · '+money(i.rate)+t('per_hour'):''}</span></span><button class="btn sm ghost" data-uninv="${esc(i.email)}">${t('btn_uninvite')}</button></div>`).join('')}</div>`:''}

/* ---------- Owner ---------- */
function ownerView(){const R=period(S.period),w=thisWeek();const act=staff().filter(s=>s.active!==false);
  const pl=S.logs.filter(l=>inR(l,R));const ap=pl.filter(l=>l.status==='approved');const pend=S.logs.filter(l=>l.status==='pending');
  const wl=S.logs.filter(l=>inR(l,w)&&l.status!=='rejected');const cap=sum(act,s=>Number(s.capacity)||0),used=sum(wl,l=>Number(l.hours)||0);
  const ws=wkStart(today());const weeks=[...Array(8)].map((_,i)=>{const a=addD(ws,(i-7)*7),r=[ymd(a),ymd(addD(a,6))];const x=S.logs.filter(l=>inR(l,r));return{a,ap:sum(x,ah),pe:sum(x.filter(l=>l.status==='pending'),l=>Number(l.hours)||0)}});
  const mx=Math.max(1,...weeks.map(x=>x.ap+x.pe));
  const C=cycleBack(S.cyc),cl=S.logs.filter(l=>inR(l,C));const cw=sum(cl.filter(l=>l.status==='pending'),l=>Number(l.hours)||0);
  const pay=staff().map(s=>{const x=cl.filter(l=>l.staffId===s.id&&l.status==='approved');const un=x.filter(l=>!l.paid);return{s,h:sum(x,ah),e:sum(x,amt),u:sum(un,amt),n:un.length,w:sum(cl.filter(l=>l.staffId===s.id&&l.status==='pending'),l=>Number(l.hours)||0)}}).filter(r=>r.h>0||r.w>0);
  const cut=cycleOf(today())[0];const dueL=S.logs.filter(l=>l.status==='approved'&&!l.paid&&l.date<cut);
  const due=staff().map(s=>{const x=dueL.filter(l=>l.staffId===s.id).sort((a,b)=>a.date.localeCompare(b.date));return{s,h:sum(x,ah),u:sum(x,amt),cycles:[...new Set(x.map(l=>cycLabel(cycleOf(pd(l.date)))))]}}).filter(r=>r.u>0).sort((a,b)=>b.u-a.u);
  const pLow=PL(S.period);
  const apps=S.people.filter(p=>['applied','shortlisted'].includes(pstat(p))).sort((a,b)=>String(a.registeredAt||'').localeCompare(String(b.registeredAt||'')));
  return`<nav class="nav" aria-label="Sections">${apps.length?`<a href="#joiners">${t('joiners')} (${apps.length})</a>`:''}<a href="#dash">${t('nav_overview')}</a><a href="#capacity">${t('nav_capacity')}</a><a href="#payroll">${t('paynow_title')}</a><a href="#cycles">${t('cycles_title')}</a><a href="#managers">${t('nav_managers')}</a><a href="#team">${t('nav_team')}</a><a href="#messages">${t('msgs_title')}</a><a href="#settings">${t('nav_settings')}</a></nav>
  ${apps.length?joinersHtml(apps):''}
  <section id="dash" style="display:grid;gap:14px"><div class="head" style="margin:0"><div><h1>${t('o_head',{n:act.length,p:Math.round(cap?used/cap*100:0)})}</h1><p class="sub">${t('o_sub',{period:'<b>'+pLow+'</b>',range:S.period==='all'?'':t('range',{a:fdate(R[0]),b:fdate(R[1])})})}</p></div>
   <div class="seg" role="group" aria-label="${t('period')}">${PERIODS.map(k=>`<button data-period="${k}" aria-pressed="${k===S.period}">${PL(k)}</button>`).join('')}</div></div>
  <div class="kpis">
   <div class="kpi"><span>${t('ko_hours')}</span><b>${hrs(sum(ap,ah))}</b><span>${t('ko_entries',{n:ap.length})}</span></div>
   <div class="kpi"><span>${t('ko_pay')}</span><b>${money(sum(ap,amt))}</b><span>${t('ko_topay',{m:money(sum(ap.filter(l=>!l.paid),amt))})}</span></div>
   <div class="kpi ${due.length?'hot':''}"><span>${t('ko_due')}</span><b>${money(sum(due,r=>r.u))}</b><span>${t('ko_due_sub')}, ${t('km_people',{n:due.length})}</span></div>
   <div class="kpi"><span>${t('ko_rec')}</span><b>${num(sum(ap,l=>Number(l.items)||0))}</b><span>${t('ko_rec_sub')}</span></div>
   <div class="kpi ${pend.length?'hot':''}"><span>${t('ko_wait')}</span><b>${pend.length}</b><span>${t('ko_wait_sub',{h:hrs(sum(pend,l=>Number(l.hours)||0))})}</span></div></div>
  <section class="card"><div class="head"><h2>${t('chart')}</h2><div class="legend"><span><i style="background:var(--blue)"></i>${t('lg_ok')}</span><span><i style="background:var(--pink)"></i>${t('lg_wait')}</span></div></div>
   <div class="chart">${weeks.map(x=>`<div class="col"><div class="v">${Math.round(x.ap+x.pe)}</div>${x.pe?`<div class="p" style="height:${x.pe/mx*100}%"></div>`:''}<div class="a" style="height:${x.ap/mx*100}%"></div><div class="l">${x.a.toLocaleDateString(loc(),{day:'numeric',month:'short'})}</div></div>`).join('')}</div></section></section>
  <section class="card" id="capacity"><div class="head"><div><h2>${t('cap_title')}</h2><p class="sub">${t('cap_sub')}</p></div></div>
   ${act.length?`<table class="stack"><thead><tr><th>${t('th_person')}</th><th>${t('th_manager')}</th><th class="n">${t('th_planned')}</th><th class="n">${t('th_logged')}</th><th>${t('th_used')}</th></tr></thead><tbody>${act.map(s=>{const lg=sum(wl.filter(l=>l.staffId===s.id),l=>Number(l.hours)||0);return`<tr><td>${esc(s.name)}</td><td>${esc(mgrName(s.managerId))}</td><td class="n">${hrs(s.capacity||0)}</td><td class="n">${hrs(lg)}</td><td>${bar(lg,s.capacity)}</td></tr>`}).join('')}</tbody><tfoot><tr><td>${t('total')}</td><td></td><td class="n">${hrs(cap)}</td><td class="n">${hrs(used)}</td><td>${bar(used,cap)}</td></tr></tfoot></table>`:`<div class="empty">${t('no_staff')}</div>`}</section>
  <section class="card" id="payroll"><div class="head"><div><h2>${t('paynow_title')}</h2><p class="sub">${t('paynow_sub')}</p></div></div>
   ${due.length?`<table class="stack"><thead><tr><th>${t('th_person')}</th><th>${t('th_for')}</th><th class="n">${t('th_approved')}</th><th class="n">${t('th_to_pay')}</th><th></th></tr></thead><tbody>${due.map(r=>`<tr><td>${esc(r.s.name)}<div class="small">${esc(payInfo(r.s))}</div><div class="small">${esc(mgrName(r.s.managerId))}</div></td><td>${r.cycles.map(esc).join('<br>')}</td><td class="n">${hrs(r.h)}</td><td class="n"><b>${money(r.u)}</b></td><td class="n"><button class="btn sm pri" data-paynow="${esc(r.s.id)}">${t('btn_paid')}</button></td></tr>`).join('')}</tbody><tfoot><tr><td>${t('total')}</td><td></td><td class="n">${hrs(sum(due,r=>r.h))}</td><td class="n">${money(sum(due,r=>r.u))}</td><td></td></tr></tfoot></table>`:`<div class="empty">${t('paynow_none')}</div>`}</section>
  <section class="card" id="cycles"><div class="head"><div><h2>${t('cycles_title')}</h2><p class="sub">${S.cyc===0?t('cyc_open',{d:fdate(C[1]),p:fdate(payday(C))}):t('cyc_closed',{p:fdate(payday(C))})}${cw?' '+t('cyc_note',{h:hrs(cw)}):''}</p></div><button class="btn" id="csv">${t('btn_csv')}</button></div>
   <div class="seg" role="group" aria-label="${t('cycles_title')}" style="margin-bottom:12px">${[0,1,2,3,4,5].map(i=>`<button data-cyc="${i}" aria-pressed="${i===S.cyc}">${cycLabel(cycleBack(i))}</button>`).join('')}</div>
   <div class="scroll"><table class="stack"><thead><tr><th>${t('th_person')}</th><th class="n">${t('th_rate')}</th><th class="n">${t('th_approved')}</th><th class="n">${t('th_earned')}</th><th class="n">${t('th_paid_amt')}</th><th class="n">${t('th_to_pay')}</th><th class="n">${t('th_wait_h')}</th><th></th></tr></thead><tbody>${pay.map(r=>`<tr><td>${esc(r.s.name)}</td><td class="n">${money(r.s.rate||0)}${t('per_hour')}</td><td class="n">${hrs(r.h)}</td><td class="n">${money(r.e)}</td><td class="n">${r.e-r.u?money(r.e-r.u):'–'}</td><td class="n">${r.u?money(r.u):'–'}</td><td class="n">${r.w?hrs(r.w):'–'}</td><td class="n">${r.n&&S.cyc>0?`<button class="btn sm" data-pay="${esc(r.s.id)}">${t('btn_paid')}</button>`:r.e&&!r.u?`<span class="small">${t('settled')}</span>`:''}</td></tr>`).join('')||`<tr><td colspan="8" class="empty">${t('no_pay')}</td></tr>`}</tbody>
   <tfoot><tr><td>${t('total')}</td><td></td><td class="n">${hrs(sum(pay,r=>r.h))}</td><td class="n">${money(sum(pay,r=>r.e))}</td><td class="n">${money(sum(pay,r=>r.e-r.u))}</td><td class="n">${money(sum(pay,r=>r.u))}</td><td class="n">${hrs(cw)}</td><td></td></tr></tfoot></table></div></section>
  <section class="card" id="managers"><div class="head"><h2>${t('mg_title')}</h2></div>${liveMgrs().length?`<table class="stack"><thead><tr><th>${t('th_manager')}</th><th class="n">${t('th_team')}</th><th class="n">${t('th_waiting')}</th><th class="n">${t('th_oldest')}</th><th class="n">${t('th_approved')} (${pLow})</th></tr></thead><tbody>${liveMgrs().map(m=>{const ids=new Set(staff().filter(s=>s.managerId===m.id).map(s=>s.id));const q=pend.filter(l=>ids.has(l.staffId)).sort((a,b)=>a.date.localeCompare(b.date));const o=q.length?Math.round((today()-pd(q[0].date))/864e5):null;
   return`<tr><td>${esc(m.name)}</td><td class="n">${ids.size}</td><td class="n">${q.length}</td><td class="n">${o===null?'–':ndays(o)}</td><td class="n">${hrs(sum(ap.filter(l=>ids.has(l.staffId)),ah))}</td></tr>`}).join('')}</tbody></table>`:`<div class="empty">${t('no_mgr')}</div>`}</section>
  <section class="card" id="team"><div class="head"><div><h2>${t('team_title')}</h2><p class="sub">${t('team_sub')}</p></div><button class="btn pri" id="addp">${t('btn_add')}</button></div>
   ${S.people.length?`<table class="stack"><thead><tr><th>${t('th_name')}</th><th>${t('th_role')}</th><th>${t('th_manager')}</th><th class="n">${t('th_rate')}</th><th class="n">${t('m_cap')}</th><th>${t('th_status')}</th><th></th></tr></thead><tbody>${[...managers(),...staff()].filter(p=>!['applied','shortlisted'].includes(pstat(p))).map(p=>`<tr><td>${esc(p.name)}</td><td>${t(p.role==='manager'?'role_manager':'role_staff')}</td><td>${p.role==='staff'?esc(mgrName(p.managerId)):''}</td><td class="n">${p.role==='staff'?money(p.rate||0)+t('per_hour'):''}</td><td class="n">${p.role==='staff'?hrs(p.capacity||0)+t('per_week'):''}</td><td>${p.active===false||pstat(p)==='declined'?`<span class="pill paid">${t('inactive_p')}</span>`:`<span class="pill approved">${t('active')}</span>`}</td><td class="n"><button class="btn sm" data-pedit="${esc(p.id)}">${t('btn_edit')}</button></td></tr>`).join('')}</tbody></table>`:`<div class="empty">${t('no_people')}</div>`}${invitesHtml(S.invites)}</section>
  ${msgsHtml()}
  <section class="card" id="settings"><div class="head"><h2>${t('set_title')}</h2></div><form class="row" id="sform"><label style="width:180px">${t('currency')}<input name="currency" maxlength="4" value="${esc(cur())}"></label><button class="btn" type="submit" style="align-self:end">${t('btn_save')}</button></form></section>`}

function msgsHtml(){const L=S.outbox||[];return`<section class="card" id="messages"><div class="head"><div><h2>${t('msgs_title')}</h2><p class="sub">${t('msgs_sub')}</p></div></div>
  ${L.length?`<table class="stack"><thead><tr><th>${t('th_time')}</th><th>${t('th_to')}</th><th>${t('th_msg')}</th><th>${t('th_status')}</th></tr></thead><tbody>${L.map(m=>`<tr><td>${new Date(m.created_at).toLocaleString(loc(),{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</td><td>${esc(pname(m.profile_id))}<div class="small">${esc(m.phone)}</div></td><td>${esc(m.body)}</td><td><span class="pill ${m.status==='sent'?'approved':m.status==='failed'?'rejected':m.status==='queued'?'pending':'paid'}">${t('ms_'+m.status)}</span>${m.error?`<div class="small">${esc(m.error)}</div>`:''}</td></tr>`).join('')}</tbody></table>`:`<div class="empty">${t('msgs_none')}</div>`}</section>`}
function joinersHtml(apps){return`<section class="card" id="joiners"><div class="head"><div><h2>${t('joiners')}</h2><p class="sub">${t('joiners_sub')}</p></div></div><div class="queue">
  ${apps.map(p=>`<div class="qi"><div class="row" style="justify-content:space-between"><h3>${esc(p.name)}</h3><span class="row"><span class="pill pending">${t(p.role==='manager'?'as_manager':'as_staff')}</span>${pstat(p)==='shortlisted'?`<span class="pill approved">${t('pill_short')}</span>`:''}</span></div>
   <div>${demoInfo(p)}</div>
   <div class="meta"><span>${esc(p.phone||'')}</span>${p.email?`<span>${esc(p.email)}</span>`:''}${p.area?`<span>${esc(p.area)}</span>`:''}<span>${esc(payInfo(p))}</span>${p.registeredAt?`<span>${t('registered_on',{d:new Date(p.registeredAt).toLocaleDateString(loc(),{day:'numeric',month:'short'})})}</span>`:''}</div>
   <div class="row" style="align-items:end">${p.role==='staff'?`<label class="mini">${t('m_manager')}<select data-dk="jm-${esc(p.id)}"><option value="">${t('no_manager')}</option>${liveMgrs().map(m=>`<option value="${esc(m.id)}"${S.drafts['_jm-'+p.id]===m.id?' selected':''}>${esc(m.name)}</option>`).join('')}</select></label>${numsHtml(p.id)}`:''}
   ${pstat(p)==='applied'?`<button class="btn" data-short="${esc(p.id)}">${t('btn_short')}</button>`:''}<button class="btn pri" data-japprove="${esc(p.id)}">${t('btn_approve')}</button><button class="btn ghost" data-jdecline="${esc(p.id)}">${t('btn_decline')}</button></div></div>`).join('')}</div></section>`}
function openPerson(p){const f=$('#pform'),E=f.elements;f.reset();$('#perr').textContent='';$('#mt').textContent=p?t('m_edit',{name:p.name}):t('m_add');f.dataset.id=p?.id||'';
  E.managerId.innerHTML=`<option value="">${t('no_manager')}</option>`+liveMgrs().map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('');
  E.name.value=p?.name||'';E.role.value=p?.role||'staff';E.managerId.value=p?(p.managerId||''):(liveMgrs()[0]?.id||'');E.upi.value=p?.upi||'';E.email.value=p?.email||'';E.email.readOnly=!!p;f.querySelector('.upiRow').hidden=!p;E.rate.value=p?.rate??'';E.capacity.value=p?.capacity??'';E.active.value=p?.active===false?'0':'1';
  $('#modal').classList.add('on');E.name.focus()}
const closeM=()=>{$('#modal').classList.remove('on');const v=$('#vmodal');if(v.classList.contains('on')){v.classList.remove('on');const p=$('#vplayer');p.pause();p.removeAttribute('src');p.load()}};
$('#vmodal').addEventListener('click',e=>{if(e.target.id==='vmodal'||e.target.closest('[data-vclose]'))closeM()});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeM()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeM()});
$('#pform').onsubmit=async e=>{e.preventDefault();const f=e.target;const v=Object.fromEntries(new FormData(f));
  if(!v.name.trim())return $('#perr').textContent=t('e_name');
  const staffR=v.role==='staff';if(staffR&&!(Number(v.rate)>0))return $('#perr').textContent=t('e_rate');
  const id=f.dataset.id;const old=id?person(id):null;
  if(!old){const email=(v.email||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return $('#perr').textContent=t('e_email');
    if(await invite({email,name:v.name.trim(),role:v.role,manager_id:staffR?(v.managerId||null):null,rate:staffR?Number(v.rate):0,capacity:staffR?Number(v.capacity)||0:0}))closeM();return}
  const ok=await put('people',id,{...(old?strip(old):{}),name:v.name.trim(),role:v.role,managerId:staffR?v.managerId:'',rate:staffR?Number(v.rate):0,capacity:staffR?Number(v.capacity)||0:0,active:v.active==='1',upi:(v.upi||'').trim(),status:old?(pstat(old)==='applied'?'active':pstat(old)):'active'});
  if(ok){closeM();toast(t(old?'t_p_saved':'t_p_added'))}};

$('#lang').onclick=()=>{S.lang=S.lang==='hi'?'en':'hi';remember();render();if(S.me)sb.from('profiles').update({lang:S.lang}).eq('id',S.me.id).then(()=>{})};
$('#app').addEventListener('change',e=>{if(e.target.id==='demofile'&&e.target.files[0])uploadDemo(e.target.files[0]);});
function videoSeconds(file){return new Promise(res=>{const v=document.createElement('video');v.preload='metadata';const u=URL.createObjectURL(file);
  const done=x=>{URL.revokeObjectURL(u);res(x)};v.onloadedmetadata=()=>done(isFinite(v.duration)?Math.round(v.duration):null);v.onerror=()=>done(null);setTimeout(()=>done(null),15000);v.src=u})}
async function uploadDemo(file){const er=$('#demoerr'),pr=$('#demoprog'),bar=$('#demobar');er.textContent='';
  if(!/^video\//.test(file.type))return er.textContent=t('e_demo_type');
  const mb=file.size/1048576;if(mb>CFG.maxVideoMB)return er.textContent=t('e_demo_size',{s:Math.round(mb),l:CFG.maxVideoMB});
  const sec=await videoSeconds(file);if(sec!=null&&(sec<CFG.demoMinMinutes*60||sec>CFG.demoMaxMinutes*60))return er.textContent=t('e_demo_len',{m:Math.round(sec/60*10)/10,a:CFG.demoMinMinutes,b:CFG.demoMaxMinutes});
  const ext=(file.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'mp4';const path=S.me.id+'/demo-'+Date.now()+'.'+ext;
  const tok=(await sb.auth.getSession()).data.session?.access_token;bar.hidden=false;
  const ok=await new Promise(res=>{const x=new XMLHttpRequest();x.open('POST',CFG.supabaseUrl.replace(/\/$/,'')+'/storage/v1/object/demo-videos/'+path);
    x.setRequestHeader('Authorization','Bearer '+tok);x.setRequestHeader('apikey',CFG.supabaseAnonKey);x.setRequestHeader('x-upsert','true');x.setRequestHeader('Content-Type',file.type);
    x.upload.onprogress=ev=>{if(ev.lengthComputable){const p=Math.round(ev.loaded/ev.total*100);pr.textContent=t('demo_uploading',{p});bar.firstElementChild.style.width=p+'%'}};
    x.onload=()=>res(x.status>=200&&x.status<300);x.onerror=()=>res(false);x.send(file)});
  if(!ok){bar.hidden=true;pr.textContent='';return er.textContent=t('e_upload')}
  const old=S.me.demoPath;const r=await sb.from('profiles').update({demo_path:path,demo_seconds:sec}).eq('id',S.me.id);
  if(r.error){return er.textContent=errMsg(r.error)}
  if(old&&old!==path)sb.storage.from('demo-videos').remove([old]).then(()=>{});
  toast(t('demo_done',{m:sec?Math.round(sec/60):'~10'}));lastKey='';await refresh()}
$('#app').addEventListener('change',e=>{const x=e.target;if(x.dataset.dk)S.drafts['_'+x.dataset.dk]=x.value});
$('#app').addEventListener('input',e=>{const x=e.target;if(x.dataset.dh)(S.drafts[x.dataset.dh]??={}).h=x.value;if(x.dataset.dn)(S.drafts[x.dataset.dn]??={}).n=x.value;if(x.dataset.dk)S.drafts['_'+x.dataset.dk]=x.value});
$('#app').addEventListener('submit',async e=>{if(e.target.id!=='sform')return;e.preventDefault();const c=e.target.elements.currency.value.trim()||'₹';
  const r=await sb.from('settings').update({currency:c}).eq('id',1);if(r.error)toast(t('t_set_fail'));else{toast(t('t_saved'));await refresh()}});
$('#app').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.period){S.period=d.period;remember();render();return}
  if(d.edit){const l=S.logs.find(x=>x.id===d.edit);const f=$('#lform');if(!l||!f)return;const E=f.elements;S.edit=l.id;E.date.value=l.date;E.hours.value=l.hours;E.project.value=l.project;E.items.value=l.items??'';E.link.value=l.link;E.note.value=l.note||'';
    setEditing(true);f.scrollIntoView({behavior:window.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches?'auto':'smooth'});E.hours.focus();return}
  if(d.del){if(d.armed){await del('logs',d.del);toast(t('t_deleted'))}else{d.armed='1';b.textContent=t('del_confirm');setTimeout(()=>{b.textContent=t('btn_delete');delete b.dataset.armed},3000)}return}
  if(d.ok||d.no){const id=d.ok||d.no,l=S.logs.find(x=>x.id===id);if(!l)return;const dr=S.drafts[id]||{};const note=(dr.n||'').trim();
    if(d.no&&!note){toast(t('t_need_note'));document.querySelector(`[data-dn="${CSS.escape(id)}"]`)?.focus();return}
    const h=dr.h===undefined||dr.h===''?Number(l.hours):Number(dr.h);if(d.ok&&!(h>=0&&h<=16))return toast(t('t_bad_hours'));
    b.disabled=true;const ok=await patch(l,{status:d.ok?'approved':'rejected',approvedHours:d.ok?h:0,rate:d.ok?Number(person(l.staffId)?.rate)||0:0,reviewNote:note,reviewedBy:S.who,reviewedAt:new Date().toISOString(),paid:false});
    if(ok){delete S.drafts[id];toast(d.ok?t('t_approved',{h:hrs(h),name:pname(l.staffId)}):t('t_rejected',{name:pname(l.staffId)}))}else b.disabled=false;return}
  if(d.undo){const l=S.logs.find(x=>x.id===d.undo);if(l){const r={...strip(l),status:'pending',reviewNote:''};delete r.approvedHours;delete r.rate;delete r.reviewedAt;delete r.reviewedBy;if(await put('logs',l.id,r))toast(t('t_undo'))}return}
  if(d.cyc!==undefined){S.cyc=Number(d.cyc);render();return}
  if(d.paynow){const cut=cycleOf(today())[0];const ls=S.logs.filter(l=>l.staffId===d.paynow&&l.status==='approved'&&!l.paid&&l.date<cut);const at=new Date().toISOString();b.disabled=true;
    for(const l of ls)await patch(l,{paid:true,paidAt:at});toast(t('t_paid',{n:ls.length,name:pname(d.paynow)}));return}
  if(d.pay){const R=cycleBack(S.cyc);const ls=S.logs.filter(l=>l.staffId===d.pay&&l.status==='approved'&&!l.paid&&inR(l,R));const at=new Date().toISOString();b.disabled=true;
    for(const l of ls)await patch(l,{paid:true,paidAt:at});toast(t('t_paid',{n:ls.length,name:pname(d.pay)}));return}
  if(d.addteam||b.id==='addnew'){const id=d.addteam||'new';const rate=Number(S.drafts['_rate-'+id]),cap=Number(S.drafts['_cap-'+id])||0;
    if(!(rate>0)){toast(t('e_rate'));document.querySelector(`[data-dk="rate-${CSS.escape(id)}"]`)?.focus();return}
    let pid=d.addteam,rec;
    if(pid){rec={...strip(person(pid)),managerId:S.who,rate,capacity:cap,active:true,status:'active'}}
    else{const name=(S.drafts['_new-name']||'').trim(),email=(S.drafts['_new-email']||'').trim().toLowerCase();if(!name){$('#nerr').textContent=t('e_name');return}
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){$('#nerr').textContent=t('e_email');return}
      b.disabled=true;if(await invite({email,name,phone:(S.drafts['_new-phone']||'').trim(),role:'staff',manager_id:S.who,rate,capacity:cap})){for(const k of['new-name','new-email','new-phone','rate-new','cap-new'])delete S.drafts['_'+k]}else b.disabled=false;return}
    b.disabled=true;if(await put('people',pid,rec)){for(const k of['rate-','cap-'])delete S.drafts['_'+k+id];if(id==='new'){delete S.drafts['_new-name'];delete S.drafts['_new-phone']}toast(t('t_added_team',{name:rec.name}));render()}else b.disabled=false;return}
  if(d.rm){if(d.armed){const p=person(d.rm);if(p&&await put('people',p.id,{...strip(p),managerId:''}))toast(t('t_removed',{name:p.name}))}else{d.armed='1';b.textContent=t('rm_confirm');setTimeout(()=>{b.textContent=t('btn_remove');delete b.dataset.armed},3000)}return}
  if(d.japprove){const p=person(d.japprove);if(!p)return;let rec={...strip(p),status:'active',active:true};
    if(p.role==='staff'){const rate=Number(S.drafts['_rate-'+p.id]);if(!(rate>0)){toast(t('e_rate'));document.querySelector(`[data-dk="rate-${CSS.escape(p.id)}"]`)?.focus();return}
      rec={...rec,rate,capacity:Number(S.drafts['_cap-'+p.id])||0,managerId:S.drafts['_jm-'+p.id]||''}}
    b.disabled=true;if(await put('people',p.id,rec))toast(t('t_j_ok',{name:p.name}));else b.disabled=false;return}
  if(d.jdecline){if(d.armed){const p=person(d.jdecline);if(p&&await put('people',p.id,{...strip(p),status:'declined',active:false}))toast(t('t_j_no',{name:p.name}))}else{d.armed='1';b.textContent=t('dec_confirm');setTimeout(()=>{b.textContent=t('btn_decline');delete b.dataset.armed},3000)}return}
  if(d.uninv){const r=await sb.from('invites').delete().eq('email',d.uninv);if(r.error)toast(errMsg(r.error));else{toast(t('t_uninvited'));await refresh()}return}
  if(d.short){const p=person(d.short);if(p&&await put('people',p.id,{...strip(p),status:'shortlisted'}))toast(t('t_short',{name:p.name}));return}
  if(d.demo){const p=person(d.demo);if(!p?.demoPath)return;const r=await sb.storage.from('demo-videos').createSignedUrl(p.demoPath,3600);if(r.error)return toast(errMsg(r.error));
    $('#vt').textContent=p.name;const v=$('#vplayer');v.src=r.data.signedUrl;$('#vopen').href=r.data.signedUrl;$('#vmodal').classList.add('on');return}
  if(b.id==='demolinkbtn'){const u=$('#demolink').value.trim();if(!/^https:\/\/\S+$/i.test(u))return $('#demoerr').textContent=t('e_link');
    b.disabled=true;const r=await sb.from('profiles').update({demo_link:u}).eq('id',S.me.id);b.disabled=false;if(r.error)return $('#demoerr').textContent=errMsg(r.error);toast(t('demo_done_link'));lastKey='';await refresh();return}
  if(b.id==='phsend'){b.disabled=true;const r=await sb.auth.updateUser({phone:S.me.phone});b.disabled=false;$('#pherr').textContent=r.error?errMsg(r.error):'';if(!r.error)toast(t('ph_sent'));return}
  if(b.id==='phverify'){const code=$('#phcode').value.trim();const r=await sb.auth.verifyOtp({phone:S.me.phone,token:code,type:'phone_change'});if(r.error)return $('#pherr').textContent=t('ph_bad');
    await sb.rpc('sync_phone_verified');toast(t('ph_ok'));await refresh();return}
  if(d.pedit){openPerson(person(d.pedit));return}
  if(b.id==='addp'){openPerson(null);return}
  if(b.id==='csv'){const R=cycleBack(S.cyc);const rows=[['Person','Rate','Approved hours','Records','Earned','Unpaid']];
    for(const s of staff()){const x=S.logs.filter(l=>l.staffId===s.id&&l.status==='approved'&&inR(l,R));if(!x.length)continue;rows.push([s.name,s.rate,sum(x,ah),sum(x,l=>Number(l.items)||0),sum(x,amt).toFixed(2),sum(x.filter(l=>!l.paid),amt).toFixed(2)])}
    const txt=rows.map(r=>r.map(c=>/[",\n]/.test(String(c))?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\n');
    try{await navigator.clipboard.writeText(txt);toast(t('t_csv'))}catch(x){toast(t('t_csv_fail'))}}
});


/* ---------- Auth and boot ---------- */
$('#out').onclick=async()=>{await sb.auth.signOut();location.reload()};
$('#app').addEventListener('click',async e=>{if(e.target.closest('#signin')){const r=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(r.error)toast(errMsg(r.error))}});
let rt;const soon=()=>{clearTimeout(rt);rt=setTimeout(refresh,400)};
let booted=false;
async function boot(user){if(!user){S.user=null;render();return}
  if(booted&&S.user?.id===user.id)return;booted=true;S.user=user;render();await refresh();
  sb.channel('ekh').on('postgres_changes',{event:'*',schema:'public',table:'work_logs'},soon).on('postgres_changes',{event:'*',schema:'public',table:'profiles'},soon).subscribe();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon()})}
if(sb){sb.auth.getSession().then(({data})=>boot(data.session?.user||null));sb.auth.onAuthStateChange((ev,session)=>{if(ev==='SIGNED_OUT'){S.user=null;render()}else if(session?.user)boot(session.user)})}
render();
})();
