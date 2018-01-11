truncate pdb.parties cascade;
truncate pdb.designations cascade;
truncate pdb.committees cascade;

insert into pdb.parties (id, name) values (nextval('pdb.party_seq'), 'AL'),
                                          (nextval('pdb.party_seq'), 'BNP'),
                                          (nextval('pdb.party_seq'), 'JP'),
                                          (nextval('pdb.party_seq'), 'NonParty') ;

insert into pdb.organizations (id, name, party_id) values 
            (nextval('pdb.organization_seq'), 'Bangladesh Chatra League',    (select id from pdb.parties where name = 'AL')),
            (nextval('pdb.organization_seq'), 'Bangladesh Mahila League',    (select id from pdb.parties where name = 'AL')),
            (nextval('pdb.organization_seq'), 'Bangladesh Awami League',     (select id from pdb.parties where name = 'AL')),
            (nextval('pdb.organization_seq'), 'Bangladesh Juba League',      (select id from pdb.parties where name = 'AL')),
            (nextval('pdb.organization_seq'), 'Jatiyotabadi Mahila Dal',     (select id from pdb.parties where name = 'BNP')),
            (nextval('pdb.organization_seq'), 'Bangladesh Jatiyotabadi Dal', (select id from pdb.parties where name = 'BNP')),
            (nextval('pdb.organization_seq'), 'Jatiyotabadi Chatra Dal',     (select id from pdb.parties where name = 'BNP')),
            (nextval('pdb.organization_seq'), 'JP Juba',                     (select id from pdb.parties where name = 'JP')),
            (nextval('pdb.organization_seq'), 'JP Mohila',                   (select id from pdb.parties where name = 'JP')),
            (nextval('pdb.organization_seq'), 'JP',                          (select id from pdb.parties where name = 'JP')),
            (nextval('pdb.organization_seq'), 'Prothom alo',                 (select id from pdb.parties where name = 'NonParty')),
            (nextval('pdb.organization_seq'), 'Daily star',                  (select id from pdb.parties where name = 'NonParty'));

insert into pdb.designations (id, name) values 
                                       (nextval('pdb.designation_seq'), 'Organizing Secretary'),
                                       (nextval('pdb.designation_seq'), 'Secretary'),
                                       (nextval('pdb.designation_seq'), 'Member'),
                                       (nextval('pdb.designation_seq'), 'Relief Affairs Secretary'),
                                       (nextval('pdb.designation_seq'), 'General Secretary'),
                                       (nextval('pdb.designation_seq'), 'Relief Affair Secretary'),
                                       (nextval('pdb.designation_seq'), 'Woman Affair Secretary'),
                                       (nextval('pdb.designation_seq'), 'Vice Organizing Secretary');

insert into pdb.committees (id, extra_details, name) values 
                                                    (nextval('pdb.committee_seq'), false, 'Union'),
                                                    (nextval('pdb.committee_seq'), false, 'Upazila'), 
                                                    (nextval('pdb.committee_seq'), false, 'Municipality'),
                                                    (nextval('pdb.committee_seq'), true, 'Collage'), 
                                                    (nextval('pdb.committee_seq'), false, 'District'),
                                                    (nextval('pdb.committee_seq'), true, 'University');

insert into pdb.teams (id, team_leader, team_name, role_name) values 
                                                    (nextval('pdb.teams_seq'), 'Lipika Bishwas', 'Narir Joy e Sobar Joy', 'ROLE_TEAM_NJSJ'),
                                                    (nextval('pdb.teams_seq'), 'Ehsan Aminul', 'Fellowship', 'ROLE_TEAM_FELLOWSHIP'), 
                                                    (nextval('pdb.teams_seq'), 'Golam Mostofa', 'Research', 'ROLE_TEAM_MNE'),
                                                    (nextval('pdb.teams_seq'), 'Sania Rahman', 'Political Party Training', 'ROLE_TEAM_PARTY_TRAINING');
