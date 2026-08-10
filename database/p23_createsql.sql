create database if not exists pickmyvenue;
use pickmyvenue;


create table roles (
    roleid int primary key auto_increment,
    rolename varchar(50) not null
);

-- =====================================
-- 2. users table
-- =====================================
create table users (
    userid int primary key auto_increment,
    username varchar(100) not null,
    password varchar(255) not null,
    firstname varchar(100),
    lastname varchar(100),
    email varchar(100) unique,
    contactnumber varchar(15),
    roleid int,
    foreign key (roleid) references roles(roleid)
);

-- =====================================
-- 3. state table
-- =====================================
create table state (
    stateid int primary key auto_increment,
    statename varchar(100) not null
);

-- =====================================
-- 4. city table
-- =====================================
create table city (
    cityid int primary key auto_increment,
    stateid int,
    cityname varchar(100) not null,
    foreign key (stateid) references state(stateid)
);

-- =====================================
-- 5. venue type table
-- =====================================
create table venuetype (
    venuetypeid int primary key auto_increment,
    venuetypename varchar(100) not null
);

-- =====================================
-- 6. venue table
-- =====================================
create table venue (
    venueid int primary key auto_increment,
    venuetypeid int,
    userid int,
    cityid int,
    venuename varchar(150) not null,
    address text,
    capacity int,
    priceperday decimal(10,2),
    registrationnumber varchar(150) not null,
    gstno varchar(150) not null,
    imageurl varchar(500) not null,

    foreign key (venuetypeid) references venuetype(venuetypeid),
    foreign key (userid) references users(userid),
    foreign key (cityid) references city(cityid)
);

-- =====================================
-- 7. review table
-- =====================================
create table review (
    reviewid int primary key auto_increment,
    userid int,
    venueid int,
    rating int check (rating between 1 and 5),
    reviewtext text,
    reviewdate timestamp default current_timestamp,

    foreign key (userid) references users(userid),
    foreign key (venueid) references venue(venueid)
);

-- =====================================
-- 8. time slot table
-- =====================================
create table timeslot (
    slotid int primary key auto_increment,
    venueid int,
    starttime time,
    endtime time,

    foreign key (venueid) references venue(venueid)
);

-- =====================================
-- 9. booking table
-- =====================================
create table booking (
    bookingid int primary key auto_increment,
    userid int,
    venueid int,
    bookingdate date,
    bookingstatus boolean default true,
    slotid int,

    foreign key (userid) references users(userid),
    foreign key (venueid) references venue(venueid),
    foreign key (slotid) references timeslot(slotid)
);



-- =====================================
-- 11. payment table
-- =====================================
create table payment (
    paymentid int primary key auto_increment,
    bookingid int,
    totalamount decimal(10,2),
    paymentdate date,

    foreign key (bookingid) references booking(bookingid)
);

-- =====================================
-- 12. service type table
-- =====================================
create table servicetype (
    servicetypeid int primary key auto_increment,
    servicename varchar(100) not null
);

-- =====================================
-- 13. service provider table
-- =====================================
create table serviceprovider (
    providerid int primary key auto_increment,
    providername varchar(100),
    userid int,
    gstno varchar(50),
    cityid int,

    foreign key (userid) references users(userid),
    foreign key (cityid) references city(cityid)
);

-- =====================================
-- 14. service provider type mapping
-- =====================================
create table serviceprovidertype (
    serviceprovidertypeid int primary key auto_increment,
    servicetypeid int,
    providerid int,
    cost decimal(10,2),

    foreign key (servicetypeid) references servicetype(servicetypeid),
    foreign key (providerid) references serviceprovider(providerid)
);

-- =====================================
-- 15. service details table
-- =====================================
create table servicedetails (
    servicedetailsid int primary key auto_increment,
    userid int,
    bookingid int,
    providerid int,
    requeststatus varchar(30) default 'pending',

    foreign key (userid) references users(userid),
    foreign key (bookingid) references booking(bookingid),
    foreign key (providerid) references serviceprovider(providerid)
);
