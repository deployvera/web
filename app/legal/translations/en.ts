import { COMPANY as C } from "../documents";
import { s } from "./section";
export default {
 "terms-of-service": [
  s("1. Parties and Subject", [
   `This agreement is concluded electronically between ${C.legalName} ("${C.brand}", the "Service Provider") and the natural or legal person using the services (the "Customer").`,
   "The agreement sets out the conditions for providing hosting, server and domain name services and related ancillary services."]),
  s("2. Scope of Service", [
   "The Service Provider makes the resources defined in the selected plan (disk, traffic, CPU and memory) available to the Customer.",
   "Plan contents and technical limits are determined by the descriptions published on the website at the time of ordering. The Service Provider reserves the right to change the infrastructure to improve service quality."]),
  s("3. Customer Obligations", undefined, [
   "Keep account information confidential and report unauthorized access immediately.",
   "Comply with applicable law, third-party rights and the Acceptable Use Policy.",
   "Remain personally responsible for hosted content and the security of applications and extensions.",
   "Ensure information supplied during registration is accurate and up to date.",
   "Before placing a paid order, provide accurate and current customer, contact, address and identity/tax information requested for applicable billing and account security checks."]),
  s("4. Charges and Renewal", [
   "Service fees are collected in advance for the period specified when ordering (monthly or yearly).",
   "Renewal fees follow the list prices applicable on the renewal date. Non-payment may result in service suspension.",
   "A Turkish national identity number or payment information is not required to start a free trial. Paid orders may require a Turkish national identity number, tax identification number or foreign identity/passport information, depending on customer type and applicable tax/invoicing rules."]),
  s("5. Suspension and Termination", [
   "Services may be suspended or the agreement terminated for unlawful content, use that threatens system security or failure to meet payment obligations.",
   "The Customer may cancel a service through the panel at any time. For refund conditions, see the Cancellation and Refund Policy."]),
  s("6. Limitation of Liability", [
   "The Service Provider's liability is limited to the fee paid for the relevant service for the last one (1) billing period.",
   "Claims arising from indirect damage, lost profits and data loss are excluded. The Customer is responsible for keeping their own backups."]),
  s("7. Dispute Resolution", ["Turkish law applies, without prejudice to mandatory jurisdiction rules for consumer transactions; the Courts and Enforcement Offices of Antalya have jurisdiction over disputes."]),
 ],
 "privacy-policy": [
  s("1. Data Collected", undefined, [
   "Account and contact data: first name, surname, email and optional phone information.",
   "Paid service data: customer type, billing address and, where applicable, Turkish national identity number, tax identification number or foreign identity/passport information.",
   "Transaction data: order and payment history, invoices, support requests, administrative interventions and security event records.",
   "Technical data: IP address, session and browser information, access, deployment, build and application activity logs.",
   "A Turkish national identity number or payment information is not required to start a free trial."]),
  s("2. Purposes of Processing", [
   "Account and transaction data are processed to establish and operate the service, provide support, handle payments and invoicing for paid orders, determine customer type and meet tax/accounting obligations.",
   "Identity/tax information is processed when required by customer type and applicable law and for proportionate account and payment security checks, rather than on the assumption that it is unconditionally required for every end-consumer invoice.",
   "IP, session, access, deployment and build logs are processed to protect the system and other users, prevent misuse and fraud, investigate security incidents and respond to legal requests."]),
  s("3. Retention", ["Data is retained for as long as necessary for its processing purpose and for applicable statutory limitation/retention periods. Financial and accounting records are kept for the period required by applicable law, while security and access records follow the defined security retention schedule; data is then deleted, destroyed or anonymized.", "IP history kept for account security is retained for 12 months from the last seen date."]),
  s("4. Sharing with Third Parties", [
   "Data may be shared with payment institutions, tax advisers/accounting providers, domain registrars, data centres and technical infrastructure providers only to the extent required for the relevant service.",
   "Identity and transaction information, including Turkish national identity numbers, may be transferred to competent courts, prosecutors, law enforcement or other public authorities upon verified, lawful written requests or decisions, strictly within their scope (see Acceptable Use Policy, section 4).", "To determine location from IP addresses, the public IP address may be sent to the third-party services ipwho.is and, as a fallback, ip-api.com (see Cookie Policy, section 5)."]),
  s("5. Security Measures", [
   "Measures include TLS in transit; application-level AES-256-GCM encryption for sensitive profile fields such as phone numbers, full addresses and identity/tax numbers; management of keys separately from data; role-based, restricted access; and security event logs.",
   "Identity numbers are not displayed in plain text on ordinary user or administrator screens. Where decryption is necessary in an authorized workflow, access is restricted to its purpose and scope and an audit record is created. The data subject's access rights under the KVKK remain reserved."]),
  s("6. Contact", [`For privacy questions, write to ${C.email}.`]),
 ],
 "kvkk-notice": [
  s("1. Data Controller", [`The data controller is ${C.legalName} (MERSIS: business formation and tax registration are in progress), at ${C.address}.`]),
  s("2. Data Categories and Collection", [
   "Account and contact information is collected electronically through registration/profile forms; order, payment and invoice information through purchasing; and IP, session, access, deployment and build records through automated website, API and hosting infrastructure logs.",
   "A Turkish national identity number or equivalent foreign identity/tax information is not mandatory for a free trial; it may be requested before a paid order according to customer type, applicable billing/tax obligations and proportionate account/payment security checks."]),
  s("3. Purposes and Legal Bases", undefined, [
   "Creating the account and service, fulfilling orders and providing support: necessity for entering into or performing a contract (Article 5/2-c).",
   "Creating and retaining invoice, tax and accounting records: the data controller's legal obligation (Article 5/2-ç).",
   "System security and prevention of misuse and fraud through IP/session/access and technical activity records: legitimate interests, provided fundamental rights and freedoms are not harmed (Article 5/2-f), and applicable legal obligations.",
   "Responding to competent authorities and legal disputes: legal obligations (Article 5/2-ç) and establishment, exercise or protection of a right (Article 5/2-e).",
   "Explicit consent for commercial electronic messages (Article 5/1).",
   "Explicit consent for advertising performance measurement and behavioural analysis (Article 5/1)."]),
  s("4. Recipients and Transfer Purposes", ["Data may be transferred to payment institutions to receive payments, tax advisers/accounting providers to fulfil financial obligations, relevant registrars/data centres/technical providers to deliver domain and infrastructure services, and competent public authorities under legal obligations, only as relevant and limited to the purpose."]),
  s("5. Advertising Measurement and Profiling", [
   "With your explicit consent, your browsing activity on the site may be analysed to measure advertising results and present more relevant content.",
   "This analysis does not result in automated decisions producing legal effects or significantly affecting you; it does not affect your service, pricing or support conditions.",
   "You may withdraw consent at any time. Withdrawal does not affect the lawfulness of processing before withdrawal, but measurement stops afterwards."]),
  s("6. International Transfers", ["If a server location outside Türkiye is selected, data may be transferred to that country under Article 9 of the KVKK with the necessary safeguards."]),
  s("7. Disclosure to Authorities and Authorized Access", [
   "Identity and transaction data, including Turkish national identity numbers, are not openly displayed on ordinary panel screens. Only persons with the relevant duties and authorization may decrypt them through a limited, recorded process to respond to a verified court decision or request by a competent prosecutor, law enforcement or public authority, fulfil a legal obligation or enable a data subject to exercise a statutory right.",
   "Disclosure to authorities is limited to the necessary data after verifying the request's authority and scope. This provision does not remove the data subject's rights under Article 11 of the KVKK."]),
  s("8. Data Subject Rights (Article 11)", undefined, [
   "Learn whether your personal data is being processed.",
   "Request information about processing if it has occurred.",
   "Request correction of incomplete or inaccurate data.",
   "Request erasure or destruction of data.",
   "Object to an adverse outcome resulting from analysis exclusively by automated systems.",
   "Seek compensation for damage caused by unlawful processing."]),
  s("9. How to Apply", [`Send requests to ${C.email} or our registered electronic mail (KEP) address, which will be published after business formation is complete. Applications are resolved within thirty (30) days at the latest.`]),
 ],
 "distance-sales-agreement": [
  s("1. Seller Details", undefined, [`Legal name: ${C.legalName}`, `Address: ${C.address}`, `Tax office / number: ${C.taxOffice} / business formation and tax registration are in progress`, `Email: ${C.email} — Phone: ${C.phone}`]),
  s("2. Service Covered", ["The hosting, server and domain services stated in the order summary form the subject of this agreement. The service price, including taxes, is shown on the order page."]),
  s("3. Right of Withdrawal", [
   "Under Article 15/1-ğ of the Turkish Regulation on Distance Contracts, there is no right of withdrawal for services performed instantly in an electronic environment.",
   "The Cancellation and Refund Policy explains the application period, scope and exceptions of refunds offered by DeployVera in addition to statutory rights."]),
  s("4. Performance Period", ["After payment approval, the service is normally provisioned automatically within a few minutes and access details are sent by email."]),
  s("5. Disputes", ["Consumers may apply to Consumer Arbitration Committees or Consumer Courts within the monetary thresholds announced by the Ministry of Trade."]),
 ],
 "refund-policy": [
  s("1. First Payment of Your First Order: Full Refund Within 30 Days", ["If you request a refund within 30 days of ordering, the full amount you paid for the first payment of your first managed Docker hosting order is refunded to your payment method. Any more favourable promotional condition shown in the order summary applies instead."]),
  s("2. Later Payments and Cancelling the Subscription", ["Unless you cancel, the subscription renews automatically at the end of each period and your saved card is charged. No refunds are given for the second and later renewal payments.", "You can cancel your subscription in the panel at any time. Cancelling stops the next renewal; your service stays available until the end of the period you have paid for and is stopped on that date. No additional charge applies if you cancel before the renewal date."]),
  s("3. Your Statutory Rights Are Reserved", ["These terms do not limit the mandatory statutory rights you have as a consumer (for example the right of withdrawal and rights relating to defective services). If you have a right that applies by law, it applies regardless of this policy."]),
  s("4. Exclusions", undefined, ["Domain registration and renewal fees.", "SSL certificates and third-party licences (cPanel, LiteSpeed, software licences).", "One-off fees such as setup and migration.", "Accounts closed for violations of the usage policy."]),
  s("5. Refund Process", ["Submit refund requests through a support ticket in the customer panel. Approved refunds are transferred to the original payment method within 3–10 business days."]),
 ],
 "delivery-and-provisioning": [
  s("1. Delivery Method", ["DeployVera does not ship physical products. Purchased hosting becomes available electronically in the customer account following payment approval and security checks."]),
  s("2. Provisioning Time", ["Docker plans suitable for automatic provisioning are normally prepared within a few minutes of payment approval. Delays caused by the provider, repository or infrastructure are shown in the panel and the customer is informed."]),
  s("3. Completion of Delivery", ["Electronic delivery occurs when the service appears active in the panel and access/deployment details are assigned to the account. Customers may report incomplete or incorrect provisioning through a support ticket."]),
  s("4. Cancellation and Refunds", ["The Cancellation and Refund Policy sets out refund coverage, exclusions and how to apply. Approved refunds are sent to the payment method used."]),
 ],
 "pre-information-form": [
  s("1. Provider", undefined, [`Legal name: ${C.legalName}`, `Address: ${C.address}`, `Email: ${C.email}`, `Phone: ${C.phone}`, "Registration status: business formation and tax registration are in progress."]),
  s("2. Service and Total Price", ["The service's main characteristics, periodic price, VAT and total payable amount are displayed on the order and payment screens immediately before the payment instruction. Customers cannot initiate payment without reviewing this summary."]),
  s("3. Performance, Withdrawal and Refunds", ["With the customer's explicit approval, digital service provisioning begins immediately after payment approval. The Distance Sales Agreement and Cancellation and Refund Policy explain withdrawal rights, exceptions and any additional refund options offered by DeployVera."]),
  s("4. Requests and Complaints", [`Customers may request support through the panel or ${C.email}. Rights to apply to Consumer Arbitration Committees and Consumer Courts for consumer transactions remain reserved.`]),
 ],
 "cookie-policy": [
  s("1. What Is a Cookie?", ["Cookies are small text files saved on your device by websites you visit. They maintain sessions and remember preferences."]),
  s("2. Cookie and storage inventory", undefined, ["deployvera_refresh: HttpOnly session renewal cookie on the API host. Without Remember me: browser session and12 hours on the server; with it: up to30 days.", "deployvera_user: a display-only session hint that grants no authorization. Browser session, or30 days with Remember me.", "deployvera_lang and deployvera_theme: selected language and theme for1 year. First-party preference cookies.", "deployvera_measurement_consent: optional measurement choice in localStorage until changed or cleared.", "With permission, deployvera_journey_session_v1 is kept in sessionStorage and renews after30 minutes of inactivity. deployvera_journey_last_visit stores the last visit time in localStorage. These optional records are cleared on withdrawal.", "deployvera_attribution and deployvera_ref_code: signup-source records of how a visitor reached the signup page (referrer type, utm_*, gclid and fbclid tags, landing path and a ?ref= code). They are strictly necessary for that purpose and need no consent; they are not cookies and are not written to localStorage, only to sessionStorage. They are cleared when the tab closes, leave the browser only as part of the signup form, and are never used for tracking across sites.", "When visitor behavior measurement is permitted, a random session ID is held in sessionStorage and a returning-visitor flag in localStorage. These optional records are cleared on withdrawal."]),
  s("3. Optional product measurement", ["Optional product measurement starts only after you choose Accept. It records action types, outcomes and duration at 25 predefined stages, including how you interact with upgrade suggestions and limit warnings, opening, completing or closing the payment window, cancellation, and repeated rapid clicks (a sign something is stuck). It does not record which button you press or what you type, only the stage, outcome and duration, and may link them to your account when signed in. Form contents, passwords and repository code are excluded. This release does not load Google Analytics or advertising trackers.", "If you choose Accept and your browser does not send a Do Not Track or Global Privacy Control signal, first-party visitor behavior measurement may also run on public pages. It records the page visited, the referring source (referring host and campaign tags), the click position as a percentage of the page, time spent and scroll depth. IP address, user ID and free text are not included in these records; account, admin and sign-in pages are not measured. These events are deleted after 90 days."]),
  s("4. Managing preferences and retention", ["Essential only or Reject disables optional measurement without blocking panel access. You can change or withdraw your choice using Cookie preferences in the footer. Separately blocking essential session cookies in your browser may prevent sign-in. Remember me is managed separately in the sign-in form.", "Your choice remains in localStorage under deployvera_measurement_consent until changed or cleared. With permission, a journey session ID is held in sessionStorage with a 30-minute inactivity window. Measurement events older than180 days are periodically removed. Session cookies and language/theme preferences are separate from optional measurement."]),
  s("5. IP Records for Account Security", ["This section describes a server-side security record, not a cookie, and it does not depend on your optional measurement choice.", "For account security and prevention of misuse, the IP address used for sign-in, session and password-reset actions is recorded against your account together with first and last seen times and browser information. The legal basis is the legitimate interest of DeployVera in protecting accounts and the service. Records are kept for 12 months from last seen and then deleted.", "Only authorized administrators can access these records, and every access is written to the audit log.", "To determine country, city and internet provider from an IP address, the public IP address may be sent to the third-party location service ipwho.is and, if it is unavailable, to ip-api.com. Only the IP address is sent; the ip-api.com request uses an unencrypted HTTP connection. Results are cached. These providers apply their own terms and may process data outside Türkiye."]),
 ],
 "sla": [
  s("1. Availability Target", ["The monthly availability target for network and server infrastructure is 99.9%. This is not a service credit or uninterrupted-operation guarantee; a binding SLA applies only if separately and expressly offered in the order summary."]),
  s("2. Measurement", ["Availability is evaluated monthly using server-side records and monitoring data for DeployVera service endpoints. Errors in the customer's application are not included in the availability calculation."]),
  s("3. Exclusions", undefined, ["Planned maintenance windows announced in advance.", "Outages caused by the customer's application or incorrect configuration.", "Force majeure and volumetric attacks against the customer."]),
  s("4. Reporting", ["Availability issues may be reported through a support ticket. Unless a service credit programme is separately defined in the order summary, no automatic credit entitlement arises; mandatory statutory consumer rights remain reserved."]),
 ],
 "acceptable-use": [
  s("1. Prohibited Content and Activities", undefined, ["Hosting unlawful or copyright-infringing content.", "Sending unsolicited bulk email (spam).", "Hosting malware, phishing pages or command-and-control infrastructure.", "Unauthorized scanning or attacks against third-party systems.", "Cryptocurrency mining and similar continuously intensive CPU use.", "Hosting proxy, VPN or tunnelling services that relay traffic (for example VLESS, VMess, Trojan, Shadowsocks, Hysteria or VPN exit nodes). This includes single-user setups protected by a password or key that carry only your own traffic. Reverse proxies and API gateways in front of your own application (for example nginx, Caddy or Traefik) are not covered. If you need an exception for a legitimate purpose, get written approval from support before deploying; each request is assessed individually and approval can be withdrawn."]),
  s("2. Resource Use", ["Shared plans are subject to fair use. Sustained high resource consumption affecting other customers first leads to notification and, if necessary, service restrictions."]),
  s("3. Reporting Violations", [`Report violations to ${C.email}. Reports are reviewed within 24 hours at the latest.`]),
  s("4. Disclosure of Identity Information in Unlawful Use", [
   "Where there are reasonable grounds to suspect use for a prohibited purpose listed here or otherwise unlawful use, relevant account, IP/session, access, deployment, build and application activity records may be preserved for security investigation and the service restricted as a precaution.",
   "The account holder's identity information (including, where available, Turkish national identity number, foreign identity/tax information, contact and billing details) and related activity records are transferred to competent courts, prosecutors, law enforcement or other public authorities conducting judicial or administrative investigations only to the necessary extent and in accordance with verified, written and lawful requests or decisions.",
   "As a Turkish national identity number is not required during a free trial, investigations of these accounts use available account information and technical records. Outside official requests, data is not shared with third parties for marketing purposes."]),
 ],
};
