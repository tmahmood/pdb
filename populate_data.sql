truncate participantdb.parties cascade;
truncate participantdb.designations cascade;
truncate participantdb.committees cascade;

insert into participantdb.parties (id, name) values (nextval('hibernate_sequence'), 'AL'),
                                                    (nextval('hibernate_sequence'), 'BNP'),
                                                    (nextval('hibernate_sequence'), 'JP'),
                                                    (nextval('hibernate_sequence'), 'NonParty') ;

insert into participantdb.organizations (id, name, party_id) values 
            (nextval('hibernate_sequence'), 'Bangladesh Chatra League',    (select id from participantdb.parties where name = 'AL')),
            (nextval('hibernate_sequence'), 'Bangladesh Mahila League',    (select id from participantdb.parties where name = 'AL')),
            (nextval('hibernate_sequence'), 'Bangladesh Awami League',     (select id from participantdb.parties where name = 'AL')),
            (nextval('hibernate_sequence'), 'Bangladesh Juba League',      (select id from participantdb.parties where name = 'AL')),
            (nextval('hibernate_sequence'), 'Jatiyotabadi Mahila Dal',     (select id from participantdb.parties where name = 'BNP')),
            (nextval('hibernate_sequence'), 'Bangladesh Jatiyotabadi Dal', (select id from participantdb.parties where name = 'BNP')),
            (nextval('hibernate_sequence'), 'Jatiyotabadi Chatra Dal',     (select id from participantdb.parties where name = 'BNP')),
            (nextval('hibernate_sequence'), 'JP Juba',                     (select id from participantdb.parties where name = 'JP')),
            (nextval('hibernate_sequence'), 'JP Mohila',                   (select id from participantdb.parties where name = 'JP')),
            (nextval('hibernate_sequence'), 'JP',                          (select id from participantdb.parties where name = 'JP')),
            (nextval('hibernate_sequence'), 'Prothom alo',                 (select id from participantdb.parties where name = 'NonParty')),
            (nextval('hibernate_sequence'), 'Daily star',                  (select id from participantdb.parties where name = 'NonParty'));

insert into participantdb.designations (id, name) values 
                                       (nextval('hibernate_sequence'), 'Organizing Secretary'),
                                       (nextval('hibernate_sequence'), 'Secretary'),
                                       (nextval('hibernate_sequence'), 'Member'),
                                       (nextval('hibernate_sequence'), 'Relief Affairs Secretary'),
                                       (nextval('hibernate_sequence'), 'General Secretary'),
                                       (nextval('hibernate_sequence'), 'Relief Affair Secretary'),
                                       (nextval('hibernate_sequence'), 'Woman Affair Secretary'),
                                       (nextval('hibernate_sequence'), 'Vice Organizing Secretary');

insert into participantdb.committees (id, extra_details, name) values 
                                                    (nextval('hibernate_sequence'), false, 'Union'),
                                                    (nextval('hibernate_sequence'), false, 'Upazila'), 
                                                    (nextval('hibernate_sequence'), false, 'Municipality'),
                                                    (nextval('hibernate_sequence'), true, 'Collage'), 
                                                    (nextval('hibernate_sequence'), false, 'District'),
                                                    (nextval('hibernate_sequence'), true, 'University');
