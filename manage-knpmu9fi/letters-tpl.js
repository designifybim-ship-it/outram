/* Outram dashboard: ready-made letters and emails.
   Text in {{double braces}} is a detail that fills in from a customer, booking or invoice,
   or that you type in the "Fill in" panel. */
(function () {
  let n = 0;
  const id = () => "b" + (++n);
  const H = (html, size = "l", align = "l") => ({ id: id(), t: "h", html, size, align });
  const P = (html, align = "l") => ({ id: id(), t: "p", html, align, size: "n" });
  const SM = (html, align = "l") => ({ id: id(), t: "p", html, align, size: "s" });
  const IMG = (label, h = 220, src = "") => ({ id: id(), t: "img", label, src, h, w: 100, align: "c" });
  const BTN = (text, url, style = "y", align = "l") => ({ id: id(), t: "btn", text, url, style, align });
  const HR = () => ({ id: id(), t: "hr" });
  const SP = (h = 16) => ({ id: id(), t: "sp", h });
  const FACTS = (rows) => ({ id: id(), t: "facts", rows });
  const SIG = (name = "{{Your name}}", title = "Founder, {{Business name}}") => ({ id: id(), t: "sig", name, title, line: true });
  const SIGN2 = (left = "Customer: {{Customer name}}", right = "For {{Business name}}") => ({ id: id(), t: "signlines", left, right });
  const UL = (items) => "<ul>" + items.map((i) => "<li>" + i + "</li>").join("") + "</ul>";

  const TO = () => P("{{Today}}<br><br>{{Customer name}}<br>{{Customer address}}");
  const RE = (t) => P("<b>Re: " + t + "</b>");
  const OWED = () => FACTS([["Invoice", "{{Invoice number}}"], ["Invoice date", "{{Invoice date}}"], ["Invoice total", "{{Invoice total}}"], ["Paid so far", "{{Amount paid}}"], ["Balance due", "{{Amount owed}}"], ["Was due on", "{{Due date}}"]]);
  const PAYHOW = () => P("<b>How to pay</b><br>{{Bank details}}<br>{{Cash payments}}");

  const L = (key, cat, name, desc, blocks, extra = {}) => ({ key, kind: "letter", cat, name, desc, blocks, design: { head: "bar", accent: "#FFC000", font: "Poppins" }, ...extra });
  const M = (key, cat, name, desc, subject, preheader, blocks) => ({ key, kind: "email", cat, name, desc, subject, preheader, blocks, design: { head: "black", accent: "#FFC000", font: "Poppins", bg: "#F4F1EA" } });

  const LETTERS = [
    /* ---------------- payments ---------------- */
    L("pay-reminder", "Payments", "Friendly payment reminder", "A polite nudge when an invoice is due or a few days late.", [
      TO(), RE("Payment reminder for invoice {{Invoice number}}"),
      P("Dear {{Customer name}},"),
      P("Thank you for renting with {{Business name}}. This is a friendly reminder that invoice {{Invoice number}} was due on {{Due date}} and still shows a balance."),
      OWED(),
      P("If you have already paid, thank you. Please send us the bank reference so we can match the payment. If not, you can pay by bank transfer or in cash:"),
      PAYHOW(),
      P("If something is holding up payment, call or WhatsApp me on {{Business phone}} and we will sort it out together."),
      P("Kind regards,"), SIG()
    ]),
    L("pay-warning", "Payments", "Warning letter: overdue payment", "A firm second notice with a pay-by date before further action.", [
      TO(), RE("Second notice: overdue balance on invoice {{Invoice number}}"),
      P("Dear {{Customer name}},"),
      P("Our records show that invoice {{Invoice number}} is now {{Days overdue}} days overdue. We contacted you about this balance before and have not yet received payment or heard back from you."),
      OWED(),
      P("<b>Please pay the full balance of {{Amount owed}} by {{Pay by date}}.</b>"),
      P("If payment is not received by that date, we will:" + UL(["stop any further rentals on your account until the balance is cleared,", "add any charges allowed under your rental agreement, and", "take further steps to recover the money owed, which may include passing the matter to a debt collector or an attorney."])),
      P("We would much rather settle this with you directly. If you cannot pay the full amount by {{Pay by date}}, contact me before then on {{Business phone}} to agree a payment plan."),
      PAYHOW(),
      P("Yours sincerely,"), SIG()
    ]),
    L("final-demand", "Payments", "Final demand before legal action", "The last letter before court. Have an attorney look over it before you send it.", [
      TO(), RE("Final demand for {{Amount owed}} owed on invoice {{Invoice number}}"),
      P("Dear {{Customer name}},"),
      P("Despite our earlier reminders, the balance of {{Amount owed}} on invoice {{Invoice number}} remains unpaid. The invoice was due on {{Due date}} and is now {{Days overdue}} days overdue."),
      OWED(),
      P("<b>This is our final demand.</b> Unless the full balance is paid, or a written payment plan is agreed with us, within seven (7) days of the date of this letter, we intend to begin legal proceedings to recover the debt without further notice. You may then also be liable for court costs, legal fees and interest."),
      P("To avoid this, please pay using the details below and send proof of payment to {{Business phone}} or {{Business email}}."),
      PAYHOW(),
      P("Yours faithfully,"), SIG()
    ]),
    L("payment-plan", "Payments", "Payment plan agreement", "Confirms instalments you've agreed, with signature lines for both of you.", [
      TO(), RE("Agreed payment plan for invoice {{Invoice number}}"),
      P("Dear {{Customer name}},"),
      P("Thank you for speaking with us about the balance on invoice {{Invoice number}}. This letter confirms the payment plan we agreed."),
      FACTS([["Total owed", "{{Amount owed}}"], ["Each payment", "{{Instalment amount}}"], ["How often", "{{Payment frequency}}"], ["First payment due", "{{First payment date}}"], ["Last payment due", "{{Last payment date}}"]]),
      P("Please make each payment on or before its due date, by bank transfer or in cash. We will send you a receipt for every payment."),
      P("If a payment is missed, the full remaining balance becomes due straight away and we may take steps to recover it. If you are going to have trouble making a payment, please call us before the due date."),
      PAYHOW(),
      P("Please sign below to show you agree to this plan, and return a copy to us."),
      SIGN2()
    ]),
    /* ---------------- rentals ---------------- */
    L("rental-confirm", "Rentals", "Rental confirmation", "Confirms the mixer, dates, site and total, with what to have ready.", [
      TO(), RE("Your mixer rental is confirmed"),
      P("Dear {{Customer first name}},"),
      P("Thank you for booking with {{Business name}}. This letter confirms the details of your rental."),
      FACTS([["Mixer", "{{Mixer}}"], ["Delivery date", "{{Rental start}}"], ["Collection date", "{{Rental end}}"], ["Rental days", "{{Days rented}}"], ["Delivery site", "{{Site address}}"], ["Daily rate", "{{Daily rate}}"], ["Delivery", "{{Delivery fee}}"], ["Total", "{{Booking total}}"]]),
      P("<b>Before we arrive</b>" + UL(["Clear a firm, level spot close to where you'll be mixing.", "Have someone aged 18 or over on site to sign the rental agreement.", "Make sure the truck can reach the spot safely."])),
      P("We'll show you how to start, run and clean the mixer when we drop it off. Need to change your dates? Call or WhatsApp {{Business phone}} as early as you can."),
      P("We look forward to helping you build."), SIG()
    ]),
    L("late-return", "Rentals", "Warning letter: mixer not returned", "For a mixer kept past its return date without an agreed extension.", [
      TO(), RE("Overdue return of rental equipment: {{Mixer}}"),
      P("Dear {{Customer name}},"),
      P("Under your rental agreement, {{Mixer}} (serial number {{Mixer serial}}) was due back on {{Rental end}}. As of the date of this letter it has not been returned, and no extension has been agreed with you."),
      P("Rental charges continue at {{Daily rate}} a day for every day the mixer is kept past the agreed date."),
      P("<b>Please contact us on {{Business phone}} within 48 hours to arrange collection or an extension.</b>"),
      P("If we do not hear from you, we will use our right under the agreement to recover the equipment from {{Site address}}. The cost of recovering it will be added to your account. Keeping rental equipment without permission may also be reported to the police."),
      P("Yours sincerely,"), SIG()
    ]),
    L("recovery", "Rentals", "Notice of equipment recovery", "Formal notice that you're collecting a mixer early, and why.", [
      TO(), RE("Notice of recovery of rental equipment"),
      P("Dear {{Customer name}},"),
      P("This is formal notice that {{Business name}} will recover {{Mixer}} (serial number {{Mixer serial}}), which remains our property under the rental agreement that started on {{Rental start}}."),
      P("<b>Reason:</b> {{Reason for recovery}}"),
      FACTS([["Equipment", "{{Mixer}}"], ["Location", "{{Site address}}"], ["Recovery date", "{{Recovery date}}"], ["Balance owed", "{{Amount owed}}"]]),
      P("Please make sure the mixer can be reached on {{Recovery date}}. Any costs of recovery, and any balance still owed, remain payable under the agreement."),
      P("If you believe this notice was sent in error, contact me straight away on {{Business phone}}."),
      P("Yours faithfully,"), SIG()
    ]),
    L("extension", "Rentals", "Rental extension confirmation", "Confirms extra days, the new return date and the extra charge.", [
      TO(), RE("Extension of your mixer rental"),
      P("Dear {{Customer first name}},"),
      P("As agreed, we have extended your rental of {{Mixer}}."),
      FACTS([["Original return date", "{{Rental end}}"], ["New return date", "{{New return date}}"], ["Extra days", "{{Extra days}}"], ["Extra charge", "{{Extra charge}}"]]),
      P("Everything else in your rental agreement stays the same. We'll send an updated invoice for the extra days."),
      P("Thank you,"), SIG()
    ]),
    L("cancellation", "Rentals", "Cancellation confirmation", "Confirms a cancelled booking and what happens to any money paid.", [
      TO(), RE("Your booking has been cancelled"),
      P("Dear {{Customer first name}},"),
      P("As requested, we have cancelled your booking for {{Mixer}} from {{Rental start}} to {{Rental end}}."),
      P("{{Refund details}}"),
      P("We hope to help with your next project. When you're ready, book online at {{Website}} or WhatsApp {{Business phone}}."),
      P("Kind regards,"), SIG()
    ]),
    /* ---------------- damage & safety ---------------- */
    L("damage", "Damage & safety", "Damage report and repair charge", "Sets out damage found when a mixer comes back, with a photo, the cost and how to pay.", [
      TO(),
      H("Charge for damage to rented equipment", "m"),
      P("Dear {{Customer name}},"),
      P("Thank you for renting from {{Business name}}. When {{Mixer}} came back to us on {{Rental end}}, we found damage that was not there when it was delivered to you. This letter sets out what we found and the cost of putting it right."),
      H("What we found", "s"),
      P("{{Damage details}}"),
      IMG("Photo of the damage", 200),
      FACTS([["Equipment", "{{Mixer}}"], ["Rental", "{{Rental start}} to {{Rental end}}"], ["Repair or replacement cost", "{{Repair cost}}"], ["Please pay by", "{{Pay by date}}"]]),
      P("Under your rental agreement, the renter is responsible for loss of or damage to the equipment during the rental, apart from normal wear and tear. We can show you the repair invoice and more photos if you would like to see them."),
      P("If you would like to talk about this charge, please call or WhatsApp us on {{Business phone}} within seven days of the date of this letter."),
      PAYHOW(),
      P("Yours sincerely,"), SIG()
    ], { design: { head: "clean", accent: "#FFC000", font: "Poppins" } }),
    L("breach-warning", "Damage & safety", "Warning letter: breach of rental agreement", "For moving, lending or misusing a mixer against the agreement.", [
      TO(), RE("Formal warning: breach of rental agreement"),
      P("Dear {{Customer name}},"),
      P("We are writing about your rental of {{Mixer}}, which started on {{Rental start}}. It has come to our attention that {{What happened}}. This is not allowed under your rental agreement."),
      P("The agreement requires that the equipment:" + UL(["stays at the delivery site, {{Site address}}, unless we agree otherwise in writing,", "is used only for mixing concrete, mortar and similar materials, by a responsible adult,", "is not lent, sub-let or handed over to anyone else, and", "is cleaned after use and protected from damage."])),
      P("<b>Please put this right immediately.</b> If it happens again, we may end the rental early, recover the mixer without further notice, and charge you for any damage or recovery costs."),
      P("Yours sincerely,"), SIG()
    ]),
    L("safety", "Damage & safety", "Safety sheet for renters", "A one-page handout to leave with every mixer.", [
      H("Using your Outram mixer safely", "l"),
      P("Thank you for renting with {{Business name}}. Please read this before you start, and keep it with the mixer."),
      IMG("Photo of the mixer set up on site", 200),
      P("<b>Setting up</b>" + UL(["Stand the mixer on firm, level ground and chock the wheels.", "Keep children, pets and onlookers well away.", "Wear gloves and eye protection. Wet concrete can burn skin."])),
      P("<b>While it's running</b>" + UL(["Keep hands, tools, hair and loose clothing away from the drum.", "Never put a shovel or your arm into a turning drum.", "Don't move the mixer while the engine is running."])),
      P("<b>Fuel and cleaning</b>" + UL(["Switch off the engine and let it cool before refuelling. No smoking near fuel.", "Switch off before cleaning or checking anything.", "Wash out the drum after every use. Don't let concrete set inside."])),
      P("<b>Something wrong?</b> Stop, switch off, and call or WhatsApp {{Business phone}}. Please don't try to repair the mixer yourself."),
      SIG("{{Business name}}", "{{Business phone}} · {{Website}}")
    ]),
    /* ---------------- customers ---------------- */
    L("thank-you", "Customers", "Thank-you letter", "A personal thank-you after a job, with a nudge to leave a review.", [
      TO(),
      P("Dear {{Customer first name}},"),
      P("Thank you for choosing {{Business name}} for your project. It means a lot to a small Barbadian business like ours, and I hope the job went smoothly."),
      P("If you were happy with the service, a short Google review would help other people find us. And whenever you're ready for your next pour, we'll be here."),
      P("With thanks,"), SIG()
    ]),
    L("proof-of-rental", "Customers", "Proof of rental (to whom it may concern)", "For a customer who needs proof of equipment hire for a bank, contractor or inspector.", [
      P("{{Today}}"),
      P("<b>To whom it may concern</b>"),
      RE("Confirmation of equipment rental"),
      P("This is to confirm that {{Customer name}} rented a concrete mixer from {{Business name}} as follows:"),
      FACTS([["Equipment", "{{Mixer}}"], ["Rental period", "{{Rental start}} to {{Rental end}}"], ["Site", "{{Site address}}"], ["Amount", "{{Booking total}}"], ["Payment status", "{{Payment status}}"]]),
      P("Please contact me on {{Business phone}} or {{Business email}} if you need anything further."),
      P("Yours faithfully,"), SIG()
    ]),
    L("deposit-refund", "Customers", "Deposit refund confirmation", "Confirms a deposit being returned, how and when.", [
      TO(), RE("Refund of your deposit"),
      P("Dear {{Customer first name}},"),
      P("Thank you for returning {{Mixer}} in good condition. We are refunding your deposit as follows:"),
      FACTS([["Deposit paid", "{{Deposit amount}}"], ["Deductions", "{{Deductions}}"], ["Amount refunded", "{{Refund amount}}"], ["Refunded by", "{{Refund method}}"], ["Date", "{{Refund date}}"]]),
      P("If anything above doesn't look right, please let me know on {{Business phone}}."),
      P("Kind regards,"), SIG()
    ]),
    /* ---------------- rent-to-own & sales ---------------- */
    L("rto-welcome", "Rent-to-own & sales", "Rent-to-own welcome and schedule", "Welcomes a rent-to-own customer and sets out the monthly payments.", [
      TO(), RE("Your rent-to-own mixer"),
      P("Dear {{Customer first name}},"),
      P("Welcome to the {{Business name}} rent-to-own plan. Here are the details of your agreement."),
      IMG("Photo of the customer's mixer", 170),
      FACTS([["Mixer", "{{Mixer}}"], ["Serial number", "{{Mixer serial}}"], ["Monthly payment", "{{Monthly payment}}"], ["Number of payments", "{{Number of payments}}"], ["First payment due", "{{First payment date}}"], ["Payment day each month", "{{Payment day}}"]]),
      P("The mixer becomes yours once the final payment is made. Until then it remains the property of {{Business name}}, and the terms of your rent-to-own agreement apply."),
      PAYHOW(),
      P("We're proud to help you start your own setup. Call me any time on {{Business phone}}."),
      P("Best wishes,"), SIG()
    ]),
    L("bill-of-sale", "Rent-to-own & sales", "Bill of sale and warranty", "Records a mixer sale, its warranty, and signatures from both sides.", [
      P("{{Today}}"),
      H("Bill of sale", "m"),
      P("{{Business name}} (the seller) sells the equipment below to {{Customer name}} (the buyer), of {{Customer address}}."),
      FACTS([["Equipment", "{{Mixer}}"], ["Serial number", "{{Mixer serial}}"], ["Condition", "{{Condition}}"], ["Sale price", "{{Sale price}}"], ["Paid by", "{{Payment method}}"], ["Warranty", "{{Warranty period}}"]]),
      P("<b>Warranty.</b> The seller will repair faults caused by defects in parts or workmanship during the warranty period above, at no charge. The warranty doesn't cover wear parts, damage from misuse, accidents, poor cleaning, running without oil, or repairs made by anyone else."),
      P("Ownership passes to the buyer once the sale price has been paid in full."),
      SIGN2("Buyer: {{Customer name}}", "Seller: for {{Business name}}")
    ]),
    /* ---------------- notices ---------------- */
    L("price-change", "Notices", "Notice of price change", "Gives regular customers notice of new rates.", [
      TO(), RE("Changes to our rental prices"),
      P("Dear {{Customer first name}},"),
      P("Thank you for renting with {{Business name}}. I'm writing to let you know that from {{Effective date}}, our prices will change as follows:"),
      FACTS([["Daily rental rate", "{{New daily rate}}"], ["Delivery", "{{New delivery fee}}"]]),
      P("Bookings made before {{Effective date}} keep the old price. {{Reason for change}}"),
      P("Thank you for your continued support."), SIG()
    ]),
    L("holiday", "Notices", "Holiday closure notice", "Lets customers know when you're closed and how to book around it.", [
      H("Holiday hours", "l"),
      P("{{Business name}} will be closed from {{Closing date}} and open again on {{Reopening date}}."),
      P("Mixers out on rent over the holiday will be collected on {{Collection date}}. If you need a mixer before we close, please book by {{Book by date}}."),
      P("Thank you for a great year, and enjoy the holidays."),
      SIG()
    ]),
    L("blank-letter", "Notices", "Blank letter", "Your letterhead, with room for anything.", [
      TO(), RE("{{Subject}}"), P("Dear {{Customer name}},"), P("Write your letter here."), P("Kind regards,"), SIG()
    ]),
    /* ---------------- staff ---------------- */
    L("staff-warning", "Staff", "Staff written warning", "A formal written warning for a driver or helper.", [
      P("{{Today}}<br><br>{{Employee name}}"), RE("Written warning"),
      P("Dear {{Employee name}},"),
      P("This letter is a formal written warning about {{Issue}}, which happened on {{Date of issue}}."),
      P("We discussed this with you on {{Meeting date}}. As explained, this falls short of what is expected in your role as {{Job title}} because {{Why it matters}}."),
      P("<b>What needs to change:</b> {{What needs to change}}"),
      P("This warning will stay on your file for {{How long}}. If the problem happens again, further action may be taken, up to and including dismissal."),
      P("If you disagree with this warning, you may reply in writing within seven days."),
      SIGN2("Employee: {{Employee name}}", "For {{Business name}}")
    ]),
    L("job-offer", "Staff", "Job offer letter", "Offers a job to a driver or helper, with pay and start date.", [
      P("{{Today}}<br><br>{{Employee name}}<br>{{Employee address}}"), RE("Offer of employment"),
      P("Dear {{Employee name}},"),
      P("I'm pleased to offer you the position of {{Job title}} with {{Business name}}."),
      FACTS([["Start date", "{{Start date}}"], ["Hours", "{{Hours}}"], ["Pay", "{{Pay}}"], ["Paid", "{{Pay frequency}}"], ["Trial period", "{{Trial period}}"]]),
      P("Your main duties will be: {{Duties}}"),
      P("Please sign below and return a copy by {{Reply by date}} to accept this offer."),
      SIGN2("Accepted: {{Employee name}}", "For {{Business name}}")
    ]),
    L("employment-confirm", "Staff", "Confirmation of employment", "Proof of job and pay for a staff member's bank or landlord.", [
      P("{{Today}}"), P("<b>To whom it may concern</b>"), RE("Confirmation of employment"),
      P("This is to confirm that {{Employee name}} has been employed by {{Business name}} as {{Job title}} since {{Start date}}."),
      P("{{Employee name}} works {{Hours}} and earns {{Pay}}, paid {{Pay frequency}}."),
      P("Please contact me on {{Business phone}} if you need to verify this."),
      P("Yours faithfully,"), SIG()
    ])
  ];

  const SITE = "https://outramsolutions.com";
  const EMAILS = [
    M("welcome", "Marketing", "Welcome to the list", "Sent to new sign-ups: who you are and how to book.", "Welcome to Outram", "Concrete mixers delivered across Barbados", [
      IMG("Header photo: a mixer on a job site", 260, "/img/hero-mixer.jpg"),
      H("Welcome to Outram", "l"),
      P("Hi {{Customer first name}},"),
      P("Thanks for signing up. We're {{Business name}}, a Barbadian business renting heavy-duty concrete mixers, delivered across the island from Byde Mill, St. George."),
      P("Here's what you'll hear from us: new mixers, mixers for sale, holiday hours and the odd tip for a better pour. Never more than once a month."),
      BTN("Book a mixer", SITE + "/booking"),
      SP(8), SIG("{{Your name}}", "Founder, {{Business name}}")
    ]),
    M("booking-confirmed", "Bookings", "Booking confirmed", "Confirms the mixer, dates and total after you book someone in.", "Your mixer is booked", "{{Rental start}} to {{Rental end}}", [
      H("You're booked in", "l"),
      P("Hi {{Customer first name}},"),
      P("Thanks for booking with {{Business name}}. Here are your rental details:"),
      FACTS([["Mixer", "{{Mixer}}"], ["Delivery", "{{Rental start}}"], ["Collection", "{{Rental end}}"], ["Site", "{{Site address}}"], ["Total", "{{Booking total}}"]]),
      P("Please have a firm, level spot ready and someone 18 or over on site to sign the rental agreement."),
      BTN("Message us on WhatsApp", "https://wa.me/12468223288", "k"),
      SP(8), SIG()
    ]),
    M("delivery-reminder", "Bookings", "Delivery tomorrow", "A reminder the day before the mixer arrives.", "Your mixer arrives tomorrow", "Here's what to have ready", [
      IMG("Photo: mixer on the truck", 220),
      H("See you tomorrow", "l"),
      P("Hi {{Customer first name}}, we're delivering {{Mixer}} to {{Site address}} on {{Rental start}}."),
      P("<b>Quick checklist</b>" + UL(["A firm, level spot close to where you'll mix", "Someone 18+ on site to sign the agreement", "A clear path for the truck"])),
      P("Running late or need to change something? Call or WhatsApp {{Business phone}}."),
      SIG()
    ]),
    M("payment-reminder", "Payments", "Payment reminder", "A friendly reminder with the balance and bank details.", "Reminder: invoice {{Invoice number}}", "Balance due {{Amount owed}}", [
      H("A quick reminder", "l"),
      P("Hi {{Customer first name}},"),
      P("This is a friendly reminder that invoice {{Invoice number}} was due on {{Due date}}."),
      FACTS([["Invoice", "{{Invoice number}}"], ["Total", "{{Invoice total}}"], ["Paid", "{{Amount paid}}"], ["Balance due", "{{Amount owed}}"]]),
      P("<b>How to pay</b><br>{{Bank details}}<br>{{Cash payments}}"),
      P("Already paid? Thank you. Just reply with the bank reference."),
      SIG()
    ]),
    M("payment-received", "Payments", "Payment received", "Thanks the customer and confirms what they paid.", "Payment received, thank you", "We've received your payment", [
      H("Thank you, payment received", "l"),
      P("Hi {{Customer first name}},"),
      P("We've received your payment for invoice {{Invoice number}}. Your receipt is attached."),
      FACTS([["Invoice", "{{Invoice number}}"], ["Paid", "{{Amount paid}}"], ["Balance", "{{Amount owed}}"]]),
      P("Thank you for renting with {{Business name}}."),
      SIG()
    ]),
    M("review-request", "Customers", "Thanks, and a review request", "Sent a day after collection to ask for a Google review.", "How did the job go?", "A quick favour from Outram", [
      H("How did the job go?", "l"),
      P("Hi {{Customer first name}},"),
      P("Thanks for renting {{Mixer}} with us. I hope everything set nicely."),
      P("If you were happy with the service, would you leave us a quick Google review? It takes a minute and really helps a small Bajan business get found."),
      BTN("Leave a review", "{{Google review link}}"),
      P("And if anything wasn't right, reply to this email and tell me. I read every one."),
      SIG()
    ]),
    M("for-sale", "Marketing", "Mixer for sale", "Announces a mixer you're selling, with photo and price.", "Mixer for sale: {{Mixer for sale}}", "Ready to go, delivered island-wide", [
      IMG("Photo of the mixer for sale", 300, "/img/mt480.jpg"),
      H("For sale: {{Mixer for sale}}", "l"),
      FACTS([["Condition", "{{Condition}}"], ["Price", "{{Sale price}}"], ["Delivery", "Anywhere in Barbados"]]),
      P("{{Description}}"),
      BTN("Ask about it on WhatsApp", "https://wa.me/12468223288"),
      SIG()
    ]),
    M("newsletter", "Marketing", "Monthly update", "A simple monthly newsletter: news, a tip and a call to book.", "What's new at Outram this month", "News, a tip, and mixers ready to go", [
      IMG("Header photo: this month's best job", 260, "/img/about-banner.jpg"),
      H("{{Headline}}", "l"),
      P("Hi {{Customer first name}},"),
      P("{{Main story}}"),
      HR(),
      H("Tip of the month", "m"),
      P("{{Tip}}"),
      IMG("Photo for the tip", 200, "/img/block-wall.jpg"),
      HR(),
      P("Planning a pour? Mixers book up fast on weekends."),
      BTN("Book a mixer", SITE + "/booking"),
      SIG()
    ]),
    M("rainy-season", "Marketing", "Book before the rain", "A seasonal push to book early for dry days.", "Beat the rain: book your mixer early", "Dry days go fast", [
      IMG("Photo: a finished slab under blue sky", 240),
      H("Dry days go fast", "l"),
      P("Hi {{Customer first name}},"),
      P("Rainy season makes good pouring days harder to find, and those days book up first. Lock in your mixer now, and if the weather turns, we'll move your booking to the next dry day."),
      BTN("Pick your dates", SITE + "/booking"),
      SIG()
    ]),
    M("holiday-hours", "Announcements", "Holiday hours", "When you're closed, and when to book by.", "Our holiday hours", "Closed {{Closing date}}, back {{Reopening date}}", [
      H("Holiday hours", "l"),
      P("Hi {{Customer first name}},"),
      P("We'll be closed from {{Closing date}} and back on {{Reopening date}}. Need a mixer before then? Book by {{Book by date}}."),
      BTN("Book now", SITE + "/booking"),
      P("Thank you for a great year from all of us at {{Business name}}."),
      SIG()
    ]),
    M("new-mixer", "Announcements", "New mixer in the fleet", "Shows off a new mixer and gets people booking it.", "Meet our newest mixer", "More mixers, more open dates", [
      IMG("Photo of the new mixer", 300, "/img/sample-mixer-3.jpg"),
      H("Meet {{New mixer name}}", "l"),
      P("Hi {{Customer first name}},"),
      P("We've added another mixer to the fleet, so there are more dates free for your next pour. {{About the mixer}}"),
      BTN("See the mixers", SITE + "/rent"),
      SIG()
    ]),
    M("price-change-email", "Announcements", "Price change", "Tells customers about new rates ahead of time.", "An update on our prices", "New rates from {{Effective date}}", [
      H("An update on our prices", "l"),
      P("Hi {{Customer first name}},"),
      P("From {{Effective date}}, our prices will change:"),
      FACTS([["Daily rental", "{{New daily rate}}"], ["Delivery", "{{New delivery fee}}"]]),
      P("Anything booked before {{Effective date}} keeps the old price. {{Reason for change}}"),
      BTN("Book at today's price", SITE + "/booking"),
      SIG()
    ]),
    M("we-miss-you", "Customers", "We miss you", "For past customers you haven't heard from in a while.", "Got a project coming up?", "Your mixer is a message away", [
      IMG("Photo: a happy customer's finished job", 240, "/img/gallery-banner.jpg"),
      H("Got a project coming up?", "l"),
      P("Hi {{Customer first name}},"),
      P("It's been a while since your last rental with us. Whenever you're ready for the next driveway, wall or slab, we'll bring the mixer to you."),
      BTN("Book a mixer", SITE + "/booking"),
      SIG()
    ]),
    M("blank-email", "Marketing", "Blank email", "Your header and footer, with room for anything.", "{{Subject}}", "", [
      IMG("Header photo", 240), H("Your headline", "l"), P("Hi {{Customer first name}},"), P("Write your email here."), BTN("Button text", SITE), SIG()
    ])
  ];

  window.LT_TEMPLATES = LETTERS.concat(EMAILS);
  window.LT_CATS = {
    letter: ["Payments", "Rentals", "Damage & safety", "Customers", "Rent-to-own & sales", "Notices", "Staff"],
    email: ["Bookings", "Payments", "Customers", "Marketing", "Announcements"]
  };
})();
