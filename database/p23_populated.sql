-- pickmyvenue sample data and select queries
-- Note: Run this after your schema has been created.

-- =========================
-- INSERT DATA
-- =========================
use pickmyvenue;
-- 1) roles
insert into roles (roleid, rolename) values
(1, 'admin'),
(2, 'user'),
(3, 'vendor'),
(4, 'service_provider');

-- 2) users
insert into users (userid, username, password, firstname, lastname, email, contactnumber, roleid) values
(1, 'admin1', 'admin123', 'system', 'admin', 'admin1@gmail.com', '9999999999', 1),
(2, 'ramesh', 'user123', 'ramesh', 'patil', 'ramesh@gmail.com', '9876543210', 2),
(3, 'venueowner', 'vendor123', 'suresh', 'sharma', 'owner@gmail.com', '9123456780', 3),
(4, 'provider1', 'provider123', 'priya', 'deshmukh', 'priya@service.com', '9876543213', 4);

-- 3) state
insert into state (stateid, statename) values
(1, 'maharashtra'),
(2, 'gujarat');

-- 4) city
insert into city (cityid, stateid, cityname) values
(1, 1, 'pune'),
(2, 1, 'mumbai'),
(3, 2, 'surat');

-- 5) venuetype
insert into venuetype (venuetypeid, venuetypename) values
(1, 'marriage hall'),
(2, 'banquet hall');

-- 6) venue
insert into venue (venueid, venuetypeid, userid, cityid, venuename, address, capacity, priceperday, registrationnumber, gstno, imageurl) values
(1, 1, 3, 1, 'grand palace', 'hadapsar, pune', 500, 75000.00, 'reg1001', 'gst1001', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800'),
(2, 2, 3, 2, 'royal banquet', 'andheri, mumbai', 300, 60000.00, 'reg1002', 'gst1002', 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800');

-- 7) review
insert into review (reviewid, userid, venueid, rating, reviewtext, reviewdate) values
(1, 2, 1, 5, 'very good venue and service', '2026-07-27'),
(2, 2, 2, 4, 'nice place for events', '2026-07-27');

-- 8) timeslot
insert into timeslot (slotid, venueid, starttime, endtime) values
(1, 1, '10:00:00', '14:00:00'),
(2, 1, '18:00:00', '23:00:00'),
(3, 2, '09:00:00', '13:00:00');

-- 9) booking
insert into booking (bookingid, userid, venueid, bookingdate, bookingstatus, slotid) values
(1, 2, 1, '2026-08-15', true, 1),
(2, 2, 2, '2026-08-20', true, 3);

-- 10) payment
insert into payment (paymentid, bookingid, totalamount, paymentdate) values
(1, 1, 75000.00, '2026-07-27'),
(2, 2, 60000.00, '2026-07-27');

-- 11) servicetype
insert into servicetype (servicetypeid, servicename) values
(1, 'catering'),
(2, 'decoration'),
(3, 'photography & videography'),
(4, 'sound system & dj'),
(5, 'event planning & coordination'),
(6, 'lighting & visual fx'),
(7, 'security & bouncer services'),
(8, 'anchor & emcee'),
(9, 'makeup & hair styling'),
(10, 'transportation & valet parking'),
(11, 'florist & stage setup'),
(12, 'cake & dessert bar');


-- 12) serviceprovider
insert into serviceprovider (providerid, providername, userid, gstno, cityid) values
(1, 'royal event services', 4, 'gst2001', 1);

-- 13) serviceprovidertype
insert into serviceprovidertype (serviceprovidertypeid, servicetypeid, providerid, cost) values
(1, 1, 1, 25000.00),
(2, 2, 1, 18000.00);

-- 14) servicedetails
insert into servicedetails (servicedetailsid, userid, bookingid, providerid, requeststatus) values
(1, 2, 1, 1, 'pending'),
(2, 2, 1, 1, 'accepted');
