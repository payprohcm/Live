/* ==========================================================================
   PayPro Client Portal: shared task library
   Used by client_portal_access.html (staff) and client_portal.html (client).
   Edit wording HERE and both pages pick it up. Keep each id the same once a
   portal link has been sent, because saved checklists point to these ids.
   kind: "upload" = client uploads a document
         "form"   = client fills in a form and uploads it. If "form" names a file,
                    the portal offers it as a download from the Live repo's forms/
                    folder (BLANK templates only: that repo is public). With no
                    file, the card says we'll send the form separately.
         "info"   = nothing to upload, we'll reach out
   ========================================================================== */
(function (root) {
  const GROUPS = [
    { group: "Company Information", items: [
      { id: "fed", kind: "upload", icon: "🏛️", def: true, name: "Federal Tax Information",
        desc: "A tax document that displays the legal business name, address, & Federal EIN number. For example: Letter from the IRS, 941 Quarterly Return copy for the most recently closed quarter, or the SS-4 or CP-575 letter from the IRS." },
      { id: "swh", kind: "upload", icon: "🏛️", def: true, name: "State Withholding Tax Information",
        desc: "A tax withholding document that states your legal business name and State EIN (for each state you operate in). For example: Quarterly Return, Letter from State Agency." },
      { id: "sui", kind: "upload", icon: "🏛️", def: true, name: "State Unemployment Tax Information",
        desc: "Your current year Unemployment Rate Notice that shows your unemployment account number and unemployment rate. For example: Current Year Quarterly Return, Rate Notice." },
      { id: "local", kind: "upload", icon: "🏛️", def: false, name: "Local Tax Information",
        desc: "A local tax withholding document that states your legal business name and local tax account number (for each city, county, or school district you withhold for). For example: a copy of a Local Tax Return, Letter from the Local Tax Agency." },
      { id: "bank", kind: "upload", icon: "🏦", def: true, name: "Company Bank Account Information",
        desc: "A copy of a voided check or official bank letter that displays the routing and account number from the operating account(s) that payroll will be funded from." },
      { id: "taxform", kind: "form", icon: "🔐", def: true, name: "Tax Agency Logins", form: "Tax Agency Logins.pdf", formLabel: "Tax Logins Form",
        desc: "Download the form, fill in the login information for each of your state and local tax agency accounts, then upload it here. If the agency allows it, you can instead set up a login for Payroll Processors and include those details on the form." },
      { id: "ret", kind: "upload", icon: "🏖️", def: false, name: "Retirement Plan Information",
        desc: "A Plan Summary document that details the eligibility requirements and employer match information." },
      { id: "pto", kind: "upload", icon: "🌴", def: false, name: "Time Off Accrual Policy",
        desc: "A copy of your time off policy, such as the relevant section of your Employee Handbook, that details how employees accrue, use, and carry over paid time off and sick time." },
      { id: "wc", kind: "upload", icon: "🦺", def: false, name: "Workers' Comp Policy Information",
        desc: "A copy of your current workers' compensation policy document showing the class codes and rates for each state you operate in." },
    ]},
    { group: "Tax Registration", items: [
      { id: "middesk", kind: "info", icon: "✉️", def: false, name: "Tax Registration Questionnaire - Middesk",
        desc: "We'll send a link from our partner, Middesk, with a questionnaire for your business. Once you complete it, Middesk will register your tax accounts." },
      { id: "ilreg", kind: "form", icon: "📝", def: false, name: "Tax Registration Questionnaire - Illinois", form: "Illinois Registration Questionnaire.xlsx",
        desc: "Download the questionnaire, fill it out, then upload it here. We need it to register your tax accounts with the state of Illinois." },
    ]},
    { group: "Payroll Information", items: [
      { id: "census", kind: "upload", icon: "🧑‍💼", def: true, name: "Employee Information",
        variants: [
          { label: "Employee Forms", kind: "form", name: "Employee Forms", states: true,
            forms: [{ label: "Federal W-4", url: "https://www.irs.gov/pub/irs-pdf/fw4.pdf" },
                    { label: "Form I-9", url: "https://www.uscis.gov/i-9" },
                    { label: "Direct Deposit Form", file: "Direct Deposit Form.pdf" }],
            desc: "Each employee fills out a Federal W-4, a state W-4 for the state they work in, an I-9, and a Direct Deposit Form. Upload the completed forms here." },
          { label: "Import File", kind: "form", name: "Employee Data via Import File",
            forms: [{ label: "Employee Import", file: "Employee Import.xlsx" },
                    { label: "Direct Deposit Import", file: "Direct Deposit Import.xlsx" }],
            desc: "Download the Employee Import and Direct Deposit Import files, complete them with each employee's information, then upload both here." },
          { label: "Onboarding App", kind: "info", name: "Employee Onboarding via iSolved",
            note: "Nothing to upload here. Your employee information goes on the Employee Data Verification file.",
            desc: "Fill in your employees' basic information, pay rates, and email addresses on the Employee Data Verification file in your task list. Your employees will then get a link to iSolved's Onboarding app to complete their new hire paperwork, including tax withholding forms and direct deposit." },
        ] },
      { id: "garn", kind: "upload", icon: "⚖️", def: false, name: "Employee Garnishments",
        desc: "A copy of the withholding order(s) from the agency that provides the details of the garnishment." },
      { id: "edv", kind: "form", icon: "👥", def: true, name: "Employee Data Verification File", form: "Employee Data Verification.xlsx",
        desc: "Download the file and have a company administrator complete it with your employees' information, then upload it here. It contains sensitive information, so please only send it through this page." },
      { id: "wage", kind: "upload", icon: "📊", def: false, name: "Employee Wage History By Quarter",
        desc: "Payroll report(s) separated by quarter for the current year with each earning, deduction, and tax code. Closed quarters: a summary report by employee. Current quarter: details by each pay date, by employee." },
    ]},
    { group: "Partner Introductions", items: [
      { id: "ecomp", kind: "info", icon: "🤝", def: false, name: "Introduction to E-Comp",
        desc: "We'll introduce you to our contact at E-Comp, who will review your workers' compensation needs. Coverage through E-Comp can connect directly to your payroll." },
      { id: "pi", kind: "info", icon: "🔗", def: false, name: "Introduction to Payroll Integrations",
        desc: "We'll ask our partner, Payroll Integrations, to connect your retirement plan provider with your payroll. Once connected, employee contributions are sent to your provider automatically after each payroll." },
      { id: "hi", kind: "info", icon: "💼", def: false, name: "Introduction to Human Interest",
        desc: "We'll introduce you to our contact at Human Interest, our retirement plan partner. Their 401(k) plans connect directly with your payroll, so contributions are handled automatically." },
    ]},
  ];
  /* State W-4 buttons for "Employee Forms". Links go to each state's official
     withholding forms page, so clients always get the current year. Add states here. */
  const STATE_W4 = {
    AL: { name: "Alabama", form: "A-4", url: "https://revenue.alabama.gov/wp-content/uploads/2025/04/A4_0425.pdf" },
    AZ: { name: "Arizona", form: "A-4", url: "https://azdor.gov/individuals/withholding-tax-individual" },
    AR: { name: "Arkansas", form: "AR4EC", url: "https://dfa.arkansas.gov/wp-content/uploads/AR4EC2023_FI.pdf" },
    CA: { name: "California", form: "DE 4", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de4.pdf" },
    CO: { name: "Colorado", form: "DR 0004", url: "https://tax.colorado.gov/DR0004" },
    CT: { name: "Connecticut", form: "CT-W4", url: "https://portal.ct.gov/drs/drs-forms/2025-forms/withholding-forms" },
    DE: { name: "Delaware", form: "DE W-4", url: "https://revenue.delaware.gov/frequently-asked-questions/delaware-w-4-employees-withholding-allowance-certificate" },
    DC: { name: "District of Columbia", form: "D-4", url: "https://otr.cfo.dc.gov/publication/form-d-4-employee-withholding-allowance-certificate" },
    GA: { name: "Georgia", form: "G-4", url: "https://dor.georgia.gov/g-4-employee-withholding" },
    HI: { name: "Hawaii", form: "HW-4", url: "https://tax.hawaii.gov/?p=12750" },
    ID: { name: "Idaho", form: "ID W-4", url: "https://tax.idaho.gov/document-mngr/forms_EIS00407" },
    IL: { name: "Illinois", form: "IL-W-4", url: "https://tax.illinois.gov/forms/withholding/currentyear.html" },
    IN: { name: "Indiana", form: "WH-4", url: "https://in.gov/dor/tax-forms/withholding-tax-forms" },
    IA: { name: "Iowa", form: "IA W-4", url: "https://revenue.iowa.gov/taxes/tax-guidance/withholding-tax/iowa-withholding-tax-information" },
    KS: { name: "Kansas", form: "K-4", url: "https://www.ksrevenue.gov/pdf/k-4.pdf" },
    KY: { name: "Kentucky", form: "K-4", url: "https://revenue.ky.gov/Documents/42A804%20(K-4)%20(2025).pdf" },
    LA: { name: "Louisiana", form: "L-4", url: "https://dam.ldr.la.gov/taxforms/1300-1-26F.pdf" },
    ME: { name: "Maine", form: "W-4ME", url: "https://www.maine.gov/revenue/sites/maine.gov.revenue/files/inline-files/26_form_w-4me_fillable.pdf" },
    MD: { name: "Maryland", form: "MW507", url: "https://www.marylandtaxes.gov/forms/current_forms/mw507.pdf" },
    MA: { name: "Massachusetts", form: "M-4", url: "https://www.mass.gov/doc/form-m-4-massachusetts-employees-withholding-exemption-certificate/download" },
    MI: { name: "Michigan", form: "MI-W4", url: "https://www.michigan.gov/documents/taxes/MI-W4_370050_7.pdf" },
    MN: { name: "Minnesota", form: "W-4MN", url: "https://www.revenue.state.mn.us/form-search?search_text=W-4MN" },
    MS: { name: "Mississippi", form: "89-350", url: "https://www.dor.ms.gov/sites/default/files/89350208.pdf" },
    MO: { name: "Missouri", form: "MO W-4", url: "https://dor.mo.gov/forms/MO%20W-4.pdf" },
    MT: { name: "Montana", form: "MW-4", url: "https://revenue.mt.gov/publications/montana-employees-withholding-allowance-and-exemption-certificate-form-mw-4" },
    NE: { name: "Nebraska", form: "W-4N", url: "https://revenue.nebraska.gov/files/doc/tax-forms/f_w4.pdf" },
    NJ: { name: "New Jersey", form: "NJ-W4", url: "https://nj.gov/treasury/taxation/pdf/current/njw4.pdf" },
    NM: { name: "New Mexico", federal: true },
    NY: { name: "New York", form: "IT-2104", url: "https://www.tax.ny.gov/pdf/current_forms/it/it2104_fill_in.pdf" },
    NC: { name: "North Carolina", form: "NC-4", url: "https://www.ncdor.gov/documents/employees-withholding-allowance-certificate-nc-4" },
    ND: { name: "North Dakota", federal: true },
    OH: { name: "Ohio", form: "IT 4", url: "https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/forms/employer_withholding/generic/wth_it4.pdf" },
    OK: { name: "Oklahoma", form: "OK-W-4", url: "https://oklahoma.gov/content/dam/ok/en/tax/documents/forms/businesses/general/OK-W-4.pdf" },
    OR: { name: "Oregon", form: "OR-W-4", url: "https://www.oregon.gov/dor/forms/FormsPubs/form-or-W-4_101-402_2025.pdf" },
    PA: { name: "Pennsylvania", none: true },
    RI: { name: "Rhode Island", form: "RI W-4", url: "https://tax.ri.gov/forms/business-tax-forms/withholding-tax-forms" },
    SC: { name: "South Carolina", form: "SC W-4", url: "https://dor.sc.gov/withholding/withholding-forms" },
    UT: { name: "Utah", federal: true },
    VT: { name: "Vermont", form: "W-4VT", url: "https://tax.vermont.gov/business-and-corp/withholding-tax/w-4vt" },
    VA: { name: "Virginia", form: "VA-4", url: "https://www.tax.virginia.gov/forms/search?category=6" },
    WV: { name: "West Virginia", form: "WV/IT-104", url: "https://tax.wv.gov/Business/Withholding" },
    WI: { name: "Wisconsin", form: "WT-4", url: "https://www.revenue.wi.gov/TaxForms2017through2019/w-204f.pdf" },
  };
  /* federal: true  = the state uses the Federal W-4, so no extra button.
     none: true     = no state W-4 needed (PA withholds a flat rate).
     url: ""        = official link still to be confirmed; no button until it's filled in. */
  const KIND_ICON = { upload: "📎", form: "📝", info: "💬" };
  const BY_ID = {};
  GROUPS.forEach(g => g.items.forEach(t => { BY_ID[t.id] = t; }));

  /* Saved format (Portal Docs column), kept small for monday's long text limit:
     { v:1, cn:"Client name", cc:"260310", due:"2027-01-09", ct:{n,e,p},
       t:[ {i:"fed"}, {i:"census",v:1}, {i:"bank",n:"edited title"}, {i:"c_ab12",n,d,k,f} ] }
     Only wording that differs from this library is saved. */
  function resolve(entry) {
    const base = BY_ID[entry.i];
    let t;
    if (base) {
      const v = base.variants ? base.variants[entry.v || 0] : null;
      t = { id: base.id, icon: base.icon, kind: (v && v.kind) || base.kind, name: (v && v.name) || base.name,
            desc: (v && v.desc) || base.desc, note: (v && v.note) || base.note || "", form: (v && v.form) || base.form || "", custom: false };
    } else {
      t = { id: entry.i, icon: KIND_ICON[entry.k || "upload"], kind: entry.k || "upload", name: "", desc: "", form: "", custom: true };
    }
    // Download buttons: [{label, href}]
    const src = (base && ((base.variants && (base.variants[entry.v || 0] || {}).forms) || base.forms)) || [];
    t.states = !!(base && ((base.variants && (base.variants[entry.v || 0] || {}).states) || base.states));
    t.forms = src.map(f => ({ label: f.label, href: f.url || "Forms/" + encodeURIComponent(f.file) }));
    if (t.states) (entry.st || []).forEach(c => { const sw = STATE_W4[c]; if (sw && sw.url) t.forms.push({ label: sw.name + " " + sw.form, href: sw.url }); });
    (entry.x || []).forEach(x => { if (x && x[0] && /^https:\/\//.test(x[1] || "")) t.forms.push({ label: x[0], href: x[1] }); });
    if (entry.n) t.name = entry.n;
    if (entry.d) t.desc = entry.d;
    if (entry.k) { t.kind = entry.k; if (t.custom) t.icon = KIND_ICON[entry.k]; }
    if (entry.f) t.form = entry.f;
    if (t.kind !== "form") t.form = "";
    // Button label: the task's formLabel if set, else the file name without its extension
    const fl = (!entry.f && base && base.formLabel) || String(t.form).replace(/\.[^.]+$/, "");
    if (t.form) t.forms.unshift({ label: fl, href: "Forms/" + encodeURIComponent(t.form) });
    t.done = !!entry.ok;   // staff marked a "we'll reach out" task as done
    t.folder = (!t.custom && FOLDERS[BUCKET[t.id]]) || FOLDERS.setup;   // where uploads land (see uploadFolder)
    return t;
  }
  /* Where each task's uploads land, inside the client's folder ("code - Name").
     Tasks not listed here (and custom tasks) go to Company Setup.
     Files keep the client's own name; Portal Received ("Task name | file name"
     per line) records which task each file belongs to.
     These paths must match the Make scenario's allowed-folder list. */
  const FOLDERS = { tax: "Tax", emp: "Company Setup/Employee Data", prior: "Company Setup/Prior Wages",
                    ret: "Benefits/Retirement", setup: "Company Setup" };
  const BUCKET = { fed: "tax", swh: "tax", sui: "tax", local: "tax", taxform: "tax", ilreg: "tax", middesk: "tax",
                   census: "emp", edv: "emp", garn: "emp", wage: "prior", ret: "ret" };
  /* Safe file/folder name. Portal Received (sent by the portal, written by Make)
     lists the received tasks' names in this form, one per line. */
  function folderName(name) {
    return String(name || "Other").replace(/["\\/:*?<>|#%]/g, "-").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 120) || "Other";
  }
  /* Portal Received: one line per file, "Task name | file name" (older: just "Task name").
     Returns the task names that have at least one file. */
  function parseReceived(text) {
    return [...new Set(String(text || "").split(/\r?\n/).map(s => s.split("|")[0].trim()).filter(Boolean))];
  }
  function decode(text) {
    if (!text) return null;
    try { const o = JSON.parse(text); return o && Array.isArray(o.t) ? o : null; } catch (e) { return null; }
  }
  root.PORTAL_LIBRARY = { FOLDERS, GROUPS, BY_ID, KIND_ICON, STATE_W4, resolve, decode, folderName, parseReceived };
})(window);
