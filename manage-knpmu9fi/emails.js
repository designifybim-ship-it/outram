/* Outram dashboard: ready-to-send emails.
   Plain text to copy into Gmail. {{...}} fills in by itself (your details, or the customer you pick).
   [Square brackets] are the only bits to change before sending. */
window.LT_EMAILS = [
  /* ---------------- bookings ---------------- */
  { cat: "Bookings", title: "Booking confirmed", when: "After you've booked someone in.",
    subject: "Your mixer is booked for [date]",
    body: `Hi {{Customer first name}},

Thanks for booking with {{Business name}}. Your mixer is confirmed.

Delivery: [day and date]
Collection: [day and date]
Site: [address]
Total: $[amount]

Before we arrive, please have a firm, level spot ready close to where you'll be mixing, and someone 18 or over on site to sign the rental agreement.

If anything changes, call or WhatsApp me on {{Business phone}}.

Thanks,
{{Your name}}
{{Business name}}
{{Business phone}}` },
  { cat: "Bookings", title: "Delivery tomorrow", when: "The day before the mixer goes out.",
    subject: "Your mixer arrives tomorrow",
    body: `Hi {{Customer first name}},

Just a reminder that we're delivering your mixer tomorrow, [day and date], to [address].

Quick checklist:
- A firm, level spot close to where you'll mix
- Someone 18 or over on site to sign the agreement
- A clear path for the truck

See you tomorrow. Call or WhatsApp {{Business phone}} if anything changes.

{{Your name}}
{{Business name}}` },
  { cat: "Bookings", title: "Dates not available", when: "When every mixer is taken on the dates they asked for.",
    subject: "About your mixer booking",
    body: `Hi {{Customer first name}},

Thanks for getting in touch. Unfortunately all of our mixers are booked on [the dates they asked for].

The next free dates are [dates]. Would any of those work for you? If you'd like, I can also put you on a waiting list and let you know straight away if a mixer comes back early.

Thanks for thinking of us,
{{Your name}}
{{Business name}}
{{Business phone}}` },
  { cat: "Bookings", title: "Extension confirmed", when: "When someone keeps the mixer longer.",
    subject: "Your rental has been extended",
    body: `Hi {{Customer first name}},

No problem, your rental has been extended. The new return date is [day and date].

That's [number] extra days at $[daily rate] a day, so $[extra amount] extra. I'll send you an updated invoice.

Thanks,
{{Your name}}
{{Business name}}` },
  { cat: "Bookings", title: "Booking cancelled", when: "When a customer cancels.",
    subject: "Your booking has been cancelled",
    body: `Hi {{Customer first name}},

As you asked, I've cancelled your mixer booking for [dates].

[If they paid: Your refund of $[amount] will be sent by [bank transfer / cash] by [date].]

Whenever you're ready for your next project, book online at {{Website}} or WhatsApp {{Business phone}}.

Kind regards,
{{Your name}}
{{Business name}}` },
  { cat: "Bookings", title: "Rain delay", when: "When the weather stops a delivery.",
    subject: "Your delivery and the weather",
    body: `Hi {{Customer first name}},

With the rain forecast for [day], it's not a good day to pour. Would you like to move your delivery to [new date]? There's no extra charge for moving it.

Just reply or WhatsApp {{Business phone}} and I'll sort it out.

{{Your name}}
{{Business name}}` },

  /* ---------------- quotes & sales ---------------- */
  { cat: "Quotes & sales", title: "Sending a quote", when: "When someone asks for a price.",
    subject: "Your quote from {{Business name}}",
    body: `Hi {{Customer first name}},

Thanks for asking. Here's the price for your job:

Mixer rental: [number] days at $[daily rate] a day = $[amount]
Delivery and collection to [parish]: $[amount]
Total: $[total]

This price is good until [date]. To book, just reply to this email or WhatsApp {{Business phone}} with the dates you want.

Thanks,
{{Your name}}
{{Business name}}` },
  { cat: "Quotes & sales", title: "Following up a quote", when: "A few days after sending a quote with no answer.",
    subject: "Following up on your quote",
    body: `Hi {{Customer first name}},

I'm just checking in on the quote I sent on [date] for your mixer rental. Do you still need a mixer for your project?

Dates are filling up for [month], so let me know soon if you'd like me to hold one for you.

Thanks,
{{Your name}}
{{Business name}}
{{Business phone}}` },
  { cat: "Quotes & sales", title: "Buying a mixer", when: "When someone asks about buying a mixer.",
    subject: "About buying a mixer",
    body: `Hi {{Customer first name}},

Thanks for your interest in buying a mixer.

The MT-480 is a 2-bag drum mixer with a 9 HP diesel engine. The price is $[price], and delivery anywhere in Barbados is from $80.

We also offer rent-to-own, so you can pay monthly and own the mixer at the end. If you'd like the details, just say.

You're welcome to come and see one at Byde Mill, St. George, Monday to Saturday, 9 to 5.

Thanks,
{{Your name}}
{{Business name}}
{{Business phone}}` },
  { cat: "Quotes & sales", title: "Rent-to-own details", when: "When someone asks how rent-to-own works.",
    subject: "How rent-to-own works",
    body: `Hi {{Customer first name}},

Here's how our rent-to-own plan works:

- You get the mixer straight away.
- You pay $[monthly amount] a month for [number] months.
- Once the last payment is made, the mixer is yours.
- Until then it's covered by our rent-to-own agreement.

If you'd like to go ahead, reply to this email or WhatsApp {{Business phone}} and I'll get the paperwork ready.

Thanks,
{{Your name}}
{{Business name}}` },

  /* ---------------- payments ---------------- */
  { cat: "Payments", title: "Here's your invoice", when: "When you send an invoice.",
    subject: "Invoice [invoice number] from {{Business name}}",
    body: `Hi {{Customer first name}},

Thanks for renting with us. Your invoice [invoice number] for $[amount] is attached, and it's due by [due date].

You can pay by bank transfer:
{{Bank details}}

Or in cash:
{{Cash payments}}

Please use [invoice number] as the reference so I can match your payment.

Thanks,
{{Your name}}
{{Business name}}` },
  { cat: "Payments", title: "Friendly payment reminder", when: "When an invoice is due or a few days late.",
    subject: "Reminder: invoice [invoice number]",
    body: `Hi {{Customer first name}},

Just a friendly reminder that invoice [invoice number] for $[amount] was due on [due date] and still shows a balance of $[balance].

If you've already paid, thank you. Please send me the bank reference so I can match it. If not, you can pay by bank transfer:
{{Bank details}}

Or in cash:
{{Cash payments}}

Any questions, call or WhatsApp {{Business phone}}.

Thanks,
{{Your name}}
{{Business name}}` },
  { cat: "Payments", title: "Overdue payment warning", when: "When a reminder hasn't worked.",
    subject: "Overdue: invoice [invoice number]",
    body: `Dear {{Customer name}},

Invoice [invoice number] is now [number] days overdue, with $[balance] still owed. We contacted you about this on [date of last reminder] and haven't received payment or heard back.

Please pay the full balance by [pay by date].

If payment isn't received by then, we will stop further rentals on your account and take steps to recover the money owed, which may include passing the matter to a debt collector.

If you can't pay it all at once, call me on {{Business phone}} before [pay by date] and we can agree a payment plan.

Bank transfer:
{{Bank details}}

Yours sincerely,
{{Your name}}
{{Business name}}` },
  { cat: "Payments", title: "Final notice before legal action", when: "The last step before court. Have an attorney look over it first.",
    subject: "Final notice: $[balance] owed to {{Business name}}",
    body: `Dear {{Customer name}},

Despite our earlier reminders, $[balance] remains unpaid on invoice [invoice number], which was due on [due date].

This is our final notice. Unless the full balance is paid, or a written payment plan is agreed with us, within seven (7) days of this email, we intend to begin legal proceedings to recover the debt without further notice. You may then also be responsible for court costs and legal fees.

To avoid this, please pay and send proof of payment to {{Business email}} or {{Business phone}}.

{{Bank details}}

Yours faithfully,
{{Your name}}
{{Business name}}` },
  { cat: "Payments", title: "Payment received", when: "When someone pays.",
    subject: "Payment received, thank you",
    body: `Hi {{Customer first name}},

Thanks, I've received your payment of $[amount] for invoice [invoice number]. Your receipt is attached.

[If there's a balance: The balance left is $[balance], due by [date].]

Thank you for renting with {{Business name}}.

{{Your name}}` },
  { cat: "Payments", title: "Payment plan agreed", when: "When you agree to take payments in parts.",
    subject: "Your payment plan",
    body: `Hi {{Customer first name}},

Thanks for talking with me. Here's the payment plan we agreed for the $[total] owed on invoice [invoice number]:

$[amount] every [week / month], starting [date], until it's paid off on [last date].

Please pay on or before each date. If a payment is going to be late, let me know before it's due. If payments are missed, the full balance becomes due straight away.

Thanks,
{{Your name}}
{{Business name}}` },

  /* ---------------- problems ---------------- */
  { cat: "Problems", title: "Mixer not returned", when: "When a mixer is kept past its return date.",
    subject: "Mixer due back on [date]",
    body: `Dear {{Customer name}},

Your rental of our mixer was due to end on [return date], and it hasn't been returned yet. No extension was agreed.

Rental charges continue at $[daily rate] a day until the mixer is back.

Please call me on {{Business phone}} within 48 hours to arrange collection or an extension. If we don't hear from you, we'll collect the mixer from [site address] under the rental agreement, and the cost of collecting it will be added to your account.

{{Your name}}
{{Business name}}` },
  { cat: "Problems", title: "Damage to the mixer", when: "When a mixer comes back damaged.",
    subject: "Damage to the rented mixer",
    body: `Dear {{Customer name}},

When the mixer came back on [date], we found this damage, which wasn't there when it was delivered:

[describe the damage]

The repair will cost $[amount]. Under the rental agreement, the renter is responsible for damage during the rental, apart from normal wear and tear. I've attached photos.

Please pay by [date], or call me on {{Business phone}} within seven days if you'd like to talk about it.

{{Your name}}
{{Business name}}` },
  { cat: "Problems", title: "Breaking the agreement", when: "When a mixer is moved, lent out or misused.",
    subject: "Your rental agreement",
    body: `Dear {{Customer name}},

It has come to our attention that [what happened, e.g. the mixer was moved to another site]. This isn't allowed under your rental agreement, which says the mixer must stay at [site address], be used only by a responsible adult, and not be lent to anyone else.

Please put this right straight away. If it happens again, we may end the rental early and collect the mixer without further notice.

{{Your name}}
{{Business name}}
{{Business phone}}` },
  { cat: "Problems", title: "Sorry, we got it wrong", when: "When something went wrong on your side.",
    subject: "I'm sorry about [what happened]",
    body: `Hi {{Customer first name}},

I'm sorry about [what happened]. That's not the service we want you to get.

To make it right, [what you'll do, e.g. we've taken $[amount] off your invoice / the next delivery is free].

Thanks for being patient with us, and for letting me know.

{{Your name}}
{{Business name}}
{{Business phone}}` },

  /* ---------------- after the job ---------------- */
  { cat: "After the job", title: "Thank you and review", when: "A day after the mixer comes back.",
    subject: "How did the job go?",
    body: `Hi {{Customer first name}},

Thanks for renting with {{Business name}}. I hope everything set nicely.

If you were happy with the service, would you leave us a quick Google review? It takes a minute and really helps a small Bajan business get found:
[Google review link]

And if anything wasn't right, just reply and tell me.

Thanks again,
{{Your name}}` },
  { cat: "After the job", title: "Checking in on a past customer", when: "For someone who rented a while ago.",
    subject: "Got another project coming up?",
    body: `Hi {{Customer first name}},

It's been a while since your last rental with us. Whenever you're ready for the next driveway, wall or slab, we'll bring the mixer to you.

Book online at {{Website}} or WhatsApp {{Business phone}}.

{{Your name}}
{{Business name}}` },
  { cat: "After the job", title: "Proof of rental", when: "When someone needs a note for a bank, contractor or inspector.",
    subject: "Confirmation of equipment rental",
    body: `To whom it may concern,

This is to confirm that {{Customer name}} rented a concrete mixer from {{Business name}} from [start date] to [end date] for use at [site address]. The rental cost was $[amount], which [has been paid in full / is still outstanding].

Please contact me on {{Business phone}} or {{Business email}} if you need anything further.

Yours faithfully,
{{Your name}}
{{Business name}}` },

  /* ---------------- business ---------------- */
  { cat: "Business", title: "Holiday hours", when: "Before you close for a holiday.",
    subject: "Our holiday hours",
    body: `Hi {{Customer first name}},

Just to let you know, {{Business name}} will be closed from [closing date] and back on [reopening date].

If you need a mixer before then, please book by [date] at {{Website}} or WhatsApp {{Business phone}}.

Thank you for your support this year.

{{Your name}}` },
  { cat: "Business", title: "Price change notice", when: "Before your prices go up.",
    subject: "An update on our prices",
    body: `Hi {{Customer first name}},

From [date], our prices will change to:
Daily rental: $[new daily rate]
Delivery: $[new delivery fee]

Anything booked before [date] keeps the old price.

Thank you for renting with us.

{{Your name}}
{{Business name}}` },
  { cat: "Business", title: "Asking a supplier for a price", when: "When you need parts, diesel or a hauler.",
    subject: "Price request from {{Business name}}",
    body: `Good day,

I run {{Business name}} in Byde Mill, St. George. Could you please send me a price for:

[what you need, how many, and when]

Please include delivery, if you deliver, and how long the price is good for.

Thank you,
{{Your name}}
{{Business name}}
{{Business phone}}` },
  { cat: "Business", title: "Booking a hauler", when: "When you need a mixer moved.",
    subject: "Haulage needed on [date]",
    body: `Good day,

I need a mixer moved on [date]:

From: [pick-up address]
To: [drop-off address]
Time: [time]

Please let me know if you're available and what it will cost.

Thank you,
{{Your name}}
{{Business name}}
{{Business phone}}` }
];
window.LT_EMAIL_CATS = ["Bookings", "Payments", "Quotes & sales", "Problems", "After the job", "Business"];
