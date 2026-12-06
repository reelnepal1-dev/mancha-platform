"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ne";

const D: Record<string, { en: string; ne: string }> = {
  "nav.home": { en: "Home", ne: "गृह" },
  "nav.stage": { en: "Stage", ne: "नाटक" },
  "nav.events": { en: "Events", ne: "कार्यक्रम" },
  "nav.books": { en: "Books", ne: "किताब" },
  "nav.learn": { en: "Learn", ne: "सिक्नुहोस्" },
  "nav.movies": { en: "Movies", ne: "चलचित्र" },
  "nav.thisWeek": { en: "This week ✦", ne: "यो हप्ता ✦" },
  "nav.list": { en: "List on Mancha", ne: "Mancha मा राख्नुहोस्" },

  "home.live": { en: "Live in {n} cities across Nepal", ne: "नेपालका {n} सहरमा" },
  "home.h1a": { en: "What's on in Nepal", ne: "नेपालमा आज राति" },
  "home.h1b": { en: "tonight.", ne: "के छ?" },
  "home.sub": { en: "Plays, gigs, exhibitions and fests worth leaving the house for. No spoilers, prices in NPR, tickets in one tap.", ne: "नाटक, कन्सर्ट, प्रदर्शनी र महोत्सव — एकै ठाउँमा। स्पोइलर छैन, मूल्य रुपैयाँमा, टिकट एक ट्यापमा।" },
  "home.tile.plays": { en: "Plays", ne: "नाटक" },
  "home.tile.playsSub": { en: "{n} on stage", ne: "{n} वटा मञ्चमा" },
  "home.tile.playsSub0": { en: "theatre near you", ne: "नजिकैको रंगमञ्च" },
  "home.tile.gigs": { en: "Gigs & fests", ne: "कन्सर्ट र महोत्सव" },
  "home.tile.gigsSub": { en: "concerts, lit fests", ne: "संगीत, साहित्य" },
  "home.tile.art": { en: "Art", ne: "कला" },
  "home.tile.artSub": { en: "galleries & shows", ne: "ग्यालरी र प्रदर्शनी" },
  "home.tile.books": { en: "Books", ne: "किताब" },
  "home.tile.booksSub": { en: "scripts, novels, poetry", ne: "नाटक, उपन्यास, कविता" },
  "home.tile.learn": { en: "Learn acting", ne: "अभिनय सिक्नुहोस्" },
  "home.tile.learnSub": { en: "classes & courses", ne: "कक्षा र कोर्स" },
  "home.onStage": { en: "On stage", ne: "मञ्चमा" },
  "home.liveTheatre": { en: "Live theatre", ne: "रंगमञ्च" },
  "home.comingUp": { en: "Coming up", ne: "आउँदै" },
  "home.events": { en: "Events near you", ne: "नजिकैका कार्यक्रम" },
  "home.ctaTitle": { en: "Run a theatre or an event?", ne: "नाटक वा कार्यक्रम चलाउनुहुन्छ?" },
  "home.ctaSub": { en: "List it on Mancha for free. Want more eyes? Get Featured.", ne: "Mancha मा निःशुल्क राख्नुहोस्। धेरैले हेरून् भन्ने? Featured गर्नुहोस्।" },

  "banner.now": { en: "Now showing", ne: "अहिले मञ्चमा" },
  "banner.details": { en: "See details", ne: "विवरण हेर्नुहोस्" },
  "btn.book": { en: "Book", ne: "टिकट" },
  "btn.bookTicket": { en: "Book Ticket", ne: "टिकट बुक गर्नुहोस्" },
  "btn.getTickets": { en: "Get Tickets", ne: "टिकट लिनुहोस्" },
  "btn.register": { en: "Register", ne: "दर्ता गर्नुहोस्" },
  "btn.notOpen": { en: "Booking not open yet", ne: "बुकिङ खुलेको छैन" },
  "btn.seeAll": { en: "See all →", ne: "सबै हेर्नुहोस् →" },
  "free": { en: "FREE", ne: "निःशुल्क" },
  "freeEntry": { en: "Free entry · just show up ✌️", ne: "निःशुल्क प्रवेश ✌️" },
  "featured": { en: "★ Featured", ne: "★ विशेष" },
  "venueTba": { en: "Venue TBA", ne: "स्थान तय हुन बाँकी" },
  "datesTba": { en: "Dates TBA", ne: "मिति तय हुन बाँकी" },
  "from": { en: "from", ne: "देखि" },
  "allCities": { en: "📍 All cities", ne: "📍 सबै सहर" },
  "everything": { en: "Everything", ne: "सबै" },
  "empty": { en: "Nothing listed yet. Check back soon.", ne: "अहिलेसम्म केही छैन। छिट्टै फेरि हेर्नुहोस्।" },

  "stage.title": { en: "Stage", ne: "नाटक" },
  "stage.sub": { en: "Live theatre across Nepal.", ne: "नेपालभरिका रंगमञ्च।" },
  "stage.theatres": { en: "Theatres by city →", ne: "सहर अनुसार रंगमञ्च →" },
  "stage.learn": { en: "Learn acting →", ne: "अभिनय सिक्नुहोस् →" },
  "stage.now": { en: "Now Showing", ne: "अहिले मञ्चमा" },
  "stage.soon": { en: "Opening Soon", ne: "छिट्टै आउँदै" },
  "stage.none": { en: "No plays on stage right now. Check back soon.", ne: "अहिले कुनै नाटक छैन। छिट्टै फेरि हेर्नुहोस्।" },

  "events.title": { en: "Events", ne: "कार्यक्रम" },
  "events.sub": { en: "Concerts, exhibitions, expos and festivals across Nepal.", ne: "नेपालभरिका कन्सर्ट, प्रदर्शनी, एक्स्पो र महोत्सव।" },
  "events.galleries": { en: "Art galleries & museums →", ne: "कला ग्यालरी र संग्रहालय →" },

  "books.title": { en: "Books", ne: "किताब" },
  "books.sub": { en: "Play scripts, Nepali literature and books on theatre, art and film.", ne: "नाटकका स्क्रिप्ट, नेपाली साहित्य र कला-रंगमञ्चका किताब।" },
  "books.soonTitle": { en: "The Mancha bookshelf opens soon", ne: "Mancha किताब पसल छिट्टै खुल्दैछ" },
  "books.soonSub": { en: "Play scripts, poetry, novels and theatre books, delivered across Nepal. Publishers and writers, list your book with us.", ne: "नाटक, कविता, उपन्यास र रंगमञ्चका किताब — नेपालभर डेलिभरी। प्रकाशक र लेखक, आफ्नो किताब राख्नुहोस्।" },
  "books.order": { en: "Order soon", ne: "छिट्टै अर्डर" },
  "books.out": { en: "Out of stock", ne: "स्टकमा छैन" },
  "books.listBook": { en: "List your book", ne: "किताब राख्नुहोस्" },

  "submit.title": { en: "Title", ne: "शीर्षक" },
  "rate.title": { en: "Rate plays", ne: "नाटकलाई रेटिङ दिनुहोस्" },
  "rate.sub": { en: "Seen a play? Give it stars. Opening soon? Tell us how excited you are. No sign-up.", ne: "नाटक हेर्नुभयो? तारा दिनुहोस्। चाँडै आउँदै छ? कत्ति उत्सुक हुनुहुन्छ भन्नुहोस्। साइन अप चाहिँदैन।" },
  "rate.tabNow": { en: "Now showing", ne: "अहिले चलिरहेको" },
  "rate.tabSoon": { en: "Coming soon", ne: "चाँडै आउँदै" },
  "rate.tabEnded": { en: "Recently ended", ne: "भर्खरै सकिएको" },
  "rate.tabTop": { en: "Top rated", ne: "उत्कृष्ट" },
  "rate.askPost": { en: "Your rating", ne: "तपाईंको रेटिङ" },
  "rate.askHype": { en: "How excited are you?", ne: "कत्ति उत्सुक हुनुहुन्छ?" },
  "rate.hypeShort": { en: "Hype", ne: "उत्सुकता" },
  "rate.first": { en: "Be the first to rate", ne: "पहिलो रेटिङ दिनुहोस्" },
  "rate.saved": { en: "Saved", ne: "सेभ भयो" },
  "rate.empty": { en: "No plays here right now.", ne: "अहिले यहाँ कुनै नाटक छैन।" },
  "rate.emptyTop": { en: "No ratings yet. Be the first!", ne: "अहिलेसम्म रेटिङ छैन। पहिलो बन्नुहोस्!" },
  "rate.note": { en: "One rating per phone per play. Tap again to change it. Excitement before opening and audience ratings after are counted separately.", ne: "एउटा फोनबाट एउटा नाटकलाई एक रेटिङ। बदल्न फेरि थिच्नुहोस्। सुरु हुनुअघिको उत्सुकता र पछिको रेटिङ छुट्टै गनिन्छ।" },
  "stage.rate": { en: "★ Rate plays", ne: "★ नाटक रेटिङ" },
  "submit.h1.play": { en: "List your play", ne: "आफ्नो नाटक राख्नुहोस्" },
  "submit.h1.event": { en: "List your event", ne: "आफ्नो कार्यक्रम राख्नुहोस्" },
  "submit.h1.course": { en: "List your class", ne: "आफ्नो कक्षा राख्नुहोस्" },
  "submit.h1.book": { en: "List your book", ne: "आफ्नो किताब राख्नुहोस्" },
  "submit.h1.other": { en: "List on Mancha", ne: "Mancha मा राख्नुहोस्" },
  "submit.sub": { en: "Plays, events, classes and books — free to list. Pick a type below. We check every listing before it goes live.", ne: "नाटक, कार्यक्रम, कक्षा र किताब — निःशुल्क। तल प्रकार छान्नुहोस्। प्रकाशित गर्नु अघि हामी जाँच गर्छौं।" },
  "submit.kind.play": { en: "🎭 Play", ne: "🎭 नाटक" },
  "submit.kind.event": { en: "✦ Event", ne: "✦ कार्यक्रम" },
  "submit.kind.course": { en: "✎ Class / course", ne: "✎ कक्षा / कोर्स" },
  "submit.kind.book": { en: "📚 Book", ne: "📚 किताब" },
  "submit.kind.other": { en: "◇ Other", ne: "◇ अन्य" },
  "submit.h1Book": { en: "List your book", ne: "आफ्नो किताब राख्नुहोस्" },
  "submit.subBook": { en: "Writers and publishers — list your book on Mancha for free. We check every listing before it goes live.", ne: "लेखक र प्रकाशक — Mancha मा आफ्नो किताब निःशुल्क राख्नुहोस्। प्रकाशित गर्नु अघि हामी जाँच गर्छौं।" },
  "submit.bookTitle": { en: "Book title", ne: "किताबको नाम" },
  "submit.author": { en: "Author", ne: "लेखक" },
  "submit.publisher": { en: "Publisher", ne: "प्रकाशक" },
  "submit.bookLang": { en: "Language", ne: "भाषा" },
  "submit.genre": { en: "Genre (play script, poetry, novel…)", ne: "विधा (नाटक, कविता, उपन्यास…)" },
  "submit.bookPrice": { en: "Price (NPR)", ne: "मूल्य (रु.)" },
  "submit.pages": { en: "Pages", ne: "पृष्ठ" },
  "submit.isbn": { en: "ISBN (optional)", ne: "ISBN (ऐच्छिक)" },
  "submit.cover": { en: "Cover image link", ne: "आवरण तस्बिर लिंक" },
  "submit.about": { en: "About the book", ne: "किताबको बारेमा" },
  "submit.photoNote": { en: "No need to upload a poster. After we review, our team will contact you on WhatsApp or email for the poster and photos.", ne: "पोस्टर अपलोड गर्नु पर्दैन। जाँचपछि हाम्रो टोलीले पोस्टर र फोटोका लागि ह्वाट्सएप वा इमेलमा सम्पर्क गर्नेछ।" },
  "submit.photoNoteBook": { en: "No need to upload a cover. After we review, our team will contact you on WhatsApp or email for the cover photo.", ne: "आवरण अपलोड गर्नु पर्दैन। जाँचपछि हाम्रो टोलीले आवरण फोटोका लागि ह्वाट्सएप वा इमेलमा सम्पर्क गर्नेछ।" },
  "notify.off": { en: "Get alerts for new shows", ne: "नयाँ शोको सूचना पाउनुहोस्" },
  "notify.on": { en: "Alerts on", ne: "सूचना खुला छ" },
  "notify.blocked": { en: "Notifications are blocked in your settings", ne: "सेटिङमा सूचना बन्द छ" },
  "submit.featuredBook": { en: "I want my book featured", ne: "मेरो किताब Featured गर्नुहोस्" },
  "submit.organizer": { en: "Group / organizer", ne: "समूह / आयोजक" },
  "submit.venue": { en: "Venue", ne: "स्थान" },
  "submit.city": { en: "City", ne: "सहर" },
  "submit.times": { en: "Show times", ne: "शो समय" },
  "submit.start": { en: "Start date", ne: "सुरु मिति" },
  "submit.end": { en: "End date", ne: "अन्तिम मिति" },
  "submit.price": { en: "Ticket price (NPR)", ne: "टिकट मूल्य (रु.)" },
  "submit.booking": { en: "Booking link", ne: "बुकिङ लिंक" },
  "submit.poster": { en: "Poster link", ne: "पोस्टर लिंक" },
  "submit.details": { en: "Details (no spoilers please)", ne: "विवरण (स्पोइलर नराख्नुहोस्)" },
  "submit.contactName": { en: "Your name", ne: "तपाईंको नाम" },
  "submit.phone": { en: "Phone / WhatsApp", ne: "फोन / ह्वाट्सएप" },
  "submit.email": { en: "Email", ne: "इमेल" },
  "submit.featured": { en: "I want a Featured spot", ne: "मलाई Featured स्थान चाहियो" },
  "submit.featuredSub": { en: "Top of the list + Home banner. We'll call you with the price.", ne: "सूचीको माथि + गृह ब्यानरमा। मूल्यका लागि हामी सम्पर्क गर्छौं।" },
  "submit.send": { en: "Send for review", ne: "समीक्षाका लागि पठाउनुहोस्" },
  "submit.required": { en: "Add a title and a phone or email.", ne: "शीर्षक र फोन वा इमेल राख्नुहोस्।" },
  "submit.thanks": { en: "Got it, thank you!", ne: "प्राप्त भयो, धन्यवाद!" },
  "submit.thanksSub": { en: "We'll review it and usually publish within a day.", ne: "हामी जाँच गरेर प्रायः एक दिनभित्र प्रकाशित गर्छौं।" },

  "nav.partners": { en: "Partners", ne: "साझेदार" },
  "partners.kicker": { en: "Mancha partners", ne: "Mancha साझेदार" },
  "partners.title": { en: "Partners", ne: "साझेदार" },
  "partners.sub": { en: "Cafés, bookstores, community spaces and theatre groups that keep Mancha at their counter. Scan the QR, see what's on, go.", ne: "काउन्टरमा Mancha राख्ने क्याफे, किताब पसल, सामुदायिक स्थल र नाट्य समूह। QR स्क्यान गर्नुहोस्, के छ हेर्नुहोस्, जानुहोस्।" },
  "partners.empty": { en: "Our first partners are joining soon. Want to be one of them?", ne: "हाम्रा पहिलो साझेदार छिट्टै जोडिँदैछन्। तपाईं पनि हुन चाहनुहुन्छ?" },
  "partners.type.cafe": { en: "Cafés", ne: "क्याफे" },
  "partners.type.bookstore": { en: "Bookstores", ne: "किताब पसल" },
  "partners.type.community": { en: "Community spaces", ne: "सामुदायिक स्थल" },
  "partners.type.theatre_group": { en: "Theatre groups", ne: "नाट्य समूह" },
  "partners.one.cafe": { en: "Café", ne: "क्याफे" },
  "partners.one.bookstore": { en: "Bookstore", ne: "किताब पसल" },
  "partners.one.community": { en: "Community space", ne: "सामुदायिक स्थल" },
  "partners.one.theatre_group": { en: "Theatre group", ne: "नाट्य समूह" },
  "partners.becomeKicker": { en: "For cafés, bookstores & groups", ne: "क्याफे, किताब पसल र समूहका लागि" },
  "partners.becomeTitle": { en: "Become a Mancha partner", ne: "Mancha साझेदार बन्नुहोस्" },
  "partners.becomeSub": { en: "Help your customers find a play or gig tonight, and we'll send people your way. It's free.", ne: "तपाईंका ग्राहकलाई आज रातिको नाटक वा कार्यक्रम खोज्न मद्दत गर्नुहोस्, हामी मान्छे तपाईंकहाँ पठाउँछौं। निःशुल्क।" },
  "partners.perk1": { en: "Free listing of your events", ne: "तपाईंका कार्यक्रम निःशुल्क सूचीमा" },
  "partners.perk1Sub": { en: "Readings, open mics, screenings, plays: we list them on Mancha at no cost.", ne: "पठन, ओपन माइक, स्क्रिनिङ, नाटक — Mancha मा निःशुल्क राख्छौं।" },
  "partners.perk2": { en: "A featured spot", ne: "विशेष स्थान" },
  "partners.perk2Sub": { en: "Your own partner page and a place in the partners strip on the Mancha home page.", ne: "तपाईंको आफ्नै साझेदार पेज र Mancha गृह पेजको साझेदार पट्टीमा स्थान।" },
  "partners.perk3": { en: "A QR stand at your counter", ne: "काउन्टरमा QR स्ट्यान्ड" },
  "partners.perk3Sub": { en: "We give you a printed stand: customers scan it to see what's on stage this week.", ne: "हामी छापिएको स्ट्यान्ड दिन्छौं — ग्राहकले स्क्यान गरेर यो हप्ता के छ हेर्छन्।" },
  "partners.ctaList": { en: "List your events", ne: "कार्यक्रम राख्नुहोस्" },
  "partners.ctaEmail": { en: "Email us", ne: "इमेल गर्नुहोस्" },
  "partners.strip": { en: "Our partners", ne: "हाम्रा साझेदार" },
  "partners.stripSub": { en: "Find Mancha at these places", ne: "यी ठाउँमा Mancha भेट्नुहोस्" },
  "partners.back": { en: "← Partners", ne: "← साझेदार" },
  "partners.address": { en: "Address", ne: "ठेगाना" },
  "partners.hours": { en: "Hours", ne: "खुल्ने समय" },
  "partners.phone": { en: "Phone", ne: "फोन" },
  "partners.since": { en: "Partner since", ne: "साझेदार भएदेखि" },
  "partners.map": { en: "Open in Maps", ne: "नक्सामा हेर्नुहोस्" },
  "partners.website": { en: "Website", ne: "वेबसाइट" },
  "partners.upcoming": { en: "On here soon", ne: "यहाँ छिट्टै" },
  "partners.noneUpcoming": { en: "Nothing listed here right now. Check back soon.", ne: "अहिले यहाँ केही सूचीमा छैन। छिट्टै फेरि हेर्नुहोस्।" },
  "partners.view": { en: "View →", ne: "हेर्नुहोस् →" },
  "partners.qrPrint": { en: "Print stand", ne: "स्ट्यान्ड छाप्नुहोस्" },
  "partners.qrHelp": { en: "A6 card (105 × 148 mm). Print at 100% scale with background graphics on, then fold or slot it into a counter stand.", ne: "A6 कार्ड (१०५ × १४८ मिमि)। १००% स्केलमा, ब्याकग्राउन्ड ग्राफिक्स खोलेर छाप्नुहोस्, अनि काउन्टर स्ट्यान्डमा राख्नुहोस्।" },

  "footer.tag": { en: "what's on in Nepal", ne: "नेपालमा के छ" },
  "footer.theatres": { en: "Theatres", ne: "रंगमञ्च" },
  "footer.galleries": { en: "Galleries", ne: "ग्यालरी" },
  "footer.learn": { en: "Learn acting", ne: "अभिनय सिक्नुहोस्" },
  "footer.partners": { en: "Partners", ne: "साझेदार" },

  "cat.concert": { en: "Concert", ne: "कन्सर्ट" },
  "cat.festival": { en: "Festival", ne: "महोत्सव" },
  "cat.comedy": { en: "Comedy", ne: "कमेडी" },
  "cat.cultural": { en: "Culture", ne: "सांस्कृतिक" },
  "cat.sports": { en: "Sports", ne: "खेलकुद" },
  "cat.workshop": { en: "Workshop", ne: "कार्यशाला" },
  "cat.exhibition": { en: "Exhibition", ne: "प्रदर्शनी" },
  "cat.expo": { en: "Expo", ne: "एक्स्पो" },
  "cat.literature": { en: "Literature", ne: "साहित्य" },
  "cat.book_fair": { en: "Book fair", ne: "पुस्तक मेला" },
  "cat.other": { en: "Other", ne: "अन्य" },
  // ── Living Stage (जीवित मञ्च) preview theme ──
  "lp.banner": { en: "Preview of the new Mancha look", ne: "नयाँ रूपको झलक" },
  "lp.back": { en: "Back to Mancha", ne: "Mancha मा फर्कनुहोस्" },
  "lp.rising": { en: "Curtain rising…", ne: "पर्दा उठ्दैछ…" },
  "lp.title": { en: "The Living Stage", ne: "जीवित मञ्च" },
  "lp.heroSub": { en: "Plays, poetry, paint and song from Nepal's stages — tonight and all week.", ne: "नेपालका मञ्चका नाटक, कविता, कला र गीत — आज राति र हप्ताभरि।" },
  "lp.heroCta": { en: "See tonight's shows", ne: "आजका प्रस्तुति हेर्नुहोस्" },
  "lp.spotlight": { en: "In the spotlight", ne: "प्रमुख प्रस्तुति" },
  "lp.act1": { en: "Act I", ne: "अङ्क १" },
  "lp.act1t": { en: "Tonight", ne: "आज" },
  "lp.act2": { en: "Act II", ne: "अङ्क २" },
  "lp.act2t": { en: "This week", ne: "यो हप्ता" },
  "lp.act3": { en: "Act III", ne: "अङ्क ३" },
  "lp.act3t": { en: "Coming up", ne: "आउँदैछ" },
  "lp.artlit": { en: "Art & Literature", ne: "कला र साहित्य" },
  "lp.artlitSub": { en: "Exhibitions, readings, open mics and evenings of song.", ne: "प्रदर्शनी, वाचन, खुला मञ्च र सांगीतिक साँझ।" },
  "lp.empty": { en: "The stage is empty tonight — see you tomorrow", ne: "आज मञ्च खाली छ — भोलि भेटौँ" },
  "lp.emptyAct": { en: "Nothing in this act yet.", ne: "यो अङ्कमा अहिले केही छैन।" },
  "lp.cat.play": { en: "Play", ne: "नाटक" },
  "lp.cat.art": { en: "Art", ne: "कला" },
  "lp.cat.lit": { en: "Literature", ne: "साहित्य" },
  "lp.cat.youth": { en: "Youth · Open mic", ne: "युवा · खुला मञ्च" },
  "lp.cat.music": { en: "Music & Dance", ne: "संगीत र नृत्य" },
  "lp.from": { en: "from", ne: "देखि" },
  "lp.free": { en: "Free", ne: "निःशुल्क" },
  "lp.tba": { en: "TBA", ne: "तय हुन बाँकी" },
  "lp.auto": { en: "Auto", ne: "स्वतः" },
  "lp.day": { en: "Day", ne: "दिन" },
  "lp.night": { en: "Night", ne: "रात" },
  "lp.lessMotion": { en: "Less motion", ne: "कम animation" },
  "lp.playbill": { en: "Playbill", ne: "नाट्य-पत्र" },
  "lp.cast": { en: "Cast", ne: "कलाकार" },
  "lp.crew": { en: "Crew", ne: "प्राविधिक टोली" },
  "lp.director": { en: "Director", ne: "निर्देशक" },
  "lp.playwright": { en: "Playwright", ne: "नाटककार" },
  "lp.group": { en: "Theatre group", ne: "नाट्य समूह" },
  "lp.venue": { en: "Venue", ne: "स्थान" },
  "lp.dates": { en: "Dates", ne: "मिति" },
  "lp.times": { en: "Show times", ne: "प्रस्तुति समय" },
  "lp.duration": { en: "Duration", ne: "अवधि" },
  "lp.min": { en: "min", ne: "मिनेट" },
  "lp.language": { en: "Language", ne: "भाषा" },
  "lp.tickets": { en: "Tickets", ne: "टिकट दर" },
  "lp.noPrices": { en: "Prices not announced yet.", ne: "मूल्य अझै घोषणा भएको छैन।" },
  "lp.book": { en: "Book ticket", ne: "टिकट काट्नुहोस्" },
  "lp.notOpen": { en: "Booking not open yet", ne: "बुकिङ खुलेको छैन" },
  "lp.story": { en: "The story", ne: "कथा" },
  "lp.rate": { en: "Offer a marigold", ne: "सयपत्री चढाउनुहोस्" },
  "lp.rateSub": { en: "Tap a flower to rate this play.", ne: "फूल थिचेर नाटकलाई मूल्याङ्कन गर्नुहोस्।" },
  "lp.rateNote": { en: "Preview — your rating isn't saved.", ne: "झलक मात्र — तपाईंको मूल्याङ्कन सुरक्षित हुँदैन।" },
  "lp.rated": { en: "{n} of 5 marigolds", ne: "५ मध्ये {n} सयपत्री" },
  "lp.allShows": { en: "← All shows", ne: "← सबै प्रस्तुति" },
  "lp.currentPage": { en: "Open the current page", ne: "हालको पृष्ठ हेर्नुहोस्" },
  "lp.gone": { en: "This play has left the stage.", ne: "यो नाटक मञ्चबाट बिदा भयो।" },
  "lp.now": { en: "Now showing", ne: "अहिले मञ्चमा" },
  "lp.opensTomorrow": { en: "Opens tomorrow", ne: "भोलि सुरु" },
  "lp.opensIn": { en: "Opens in {n} days", ne: "{n} दिनमा सुरु" },
  "lp.lastToday": { en: "Last show today", ne: "आज अन्तिम प्रस्तुति" },
  "lp.closesTomorrow": { en: "Closes tomorrow", ne: "भोलि अन्तिम दिन" },
  "lp.closingIn": { en: "Closing in {n} days", ne: "{n} दिनमा समाप्त" },
  "lp.datesTba": { en: "Dates TBA", ne: "मिति तय हुन बाँकी" },
  "lp.save": { en: "Save", ne: "सुरक्षित" },
  "lp.saved": { en: "Saved", ne: "सुरक्षित गरियो" },
  "lp.seeAllPlays": { en: "All plays", ne: "सबै नाटक" },
  "lp.seeAllEvents": { en: "All events", ne: "सबै कार्यक्रम" },
  "lp.nav.home": { en: "Home", ne: "घर" },
  "lp.nav.stage": { en: "Stage", ne: "मञ्च" },
  "lp.nav.events": { en: "Events & Art", ne: "कार्यक्रम" },
  "lp.nav.rate": { en: "Rate", ne: "रेटिङ" },
  "lp.nav.me": { en: "Me", ne: "मेरो" },
  "lp.nav.more": { en: "More", ne: "थप" },
  "lp.nav.close": { en: "Close", ne: "बन्द" },
  "lp.me.title": { en: "My stage", ne: "मेरो मञ्च" },
  "lp.me.saved": { en: "Saved plays", ne: "सुरक्षित नाटक" },
  "lp.me.savedEmpty": { en: "Tap ♡ Save on any play and it waits for you here.", ne: "कुनै पनि नाटकमा ♡ थिच्नुहोस्, यहाँ बस्नेछ।" },
  "lp.me.savedNote": { en: "Preview: saved on this phone only.", ne: "झलक: यही फोनमा मात्र सुरक्षित।" },
  "lp.me.alerts": { en: "New-show alerts", ne: "नयाँ प्रस्तुतिको सूचना" },
  "lp.me.alertsSub": { en: "Tap the bell to hear when a new play or event is listed.", ne: "नयाँ नाटक वा कार्यक्रम आउँदा थाहा पाउन घण्टी थिच्नुहोस्।" },
  "lp.me.alertsNone": { en: "This browser can't receive alerts. Install the Mancha app on Android to get them.", ne: "यो ब्राउजरमा सूचना आउँदैन। सूचनाका लागि Android मा Mancha एप राख्नुहोस्।" },
  "lp.me.passport": { en: "Theatre Passport", ne: "रंगमञ्च राहदानी" },
  "lp.me.passportSub": { en: "Coming soon: a stamp for every play you see, badges for every theatre.", ne: "छिट्टै: हेरेको हरेक नाटकको छाप, हरेक रंगमञ्चको ब्याज।" },
  "lp.me.soon": { en: "Coming soon", ne: "छिट्टै" },
  "lp.me.everything": { en: "Everything on Mancha", ne: "Mancha मा सबै" },

};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: string, vars?: Record<string, string | number>) => string };
const LangCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => D[k]?.en ?? k });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("mancha.lang");
    if (saved === "ne" || saved === "en") setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "ne" ? "ne" : "en";
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("mancha.lang", l);
  };
  const t = useCallback(
    (k: string, vars?: Record<string, string | number>) => {
      let s = D[k]?.[lang] ?? D[k]?.en ?? k;
      for (const [v, x] of Object.entries(vars ?? {})) s = s.replace(`{${v}}`, String(x));
      return s;
    },
    [lang],
  );
  return <LangCtx.Provider value={{ lang, setLang, t }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** Translated UI string; safe to use inside server components. */
export function T({ k, vars }: { k: string; vars?: Record<string, string | number> }) {
  return <>{useLang().t(k, vars)}</>;
}

/** Content text with an optional Nepali version (e.g. title / title_ne). */
export function L({ en, ne }: { en: string; ne?: string | null }) {
  const { lang } = useLang();
  return <>{lang === "ne" && ne ? ne : en}</>;
}

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex rounded-xl bg-white/5 p-0.5 text-xs font-bold ring-1 ring-white/10" role="group" aria-label="Language">
      {(["en", "ne"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`rounded-lg px-2.5 py-1.5 transition ${lang === l ? "bg-primary text-bg" : "text-muted"}`}>
          {l === "en" ? "EN" : "ने"}
        </button>
      ))}
    </div>
  );
}
