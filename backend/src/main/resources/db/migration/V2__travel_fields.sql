ALTER TABLE trips ADD COLUMN source varchar(255);
ALTER TABLE trips ADD COLUMN destination varchar(255);
ALTER TABLE trips ADD COLUMN travel_date date;
ALTER TABLE trips ADD COLUMN travel_time time;
ALTER TABLE trips ADD COLUMN trip_type varchar(50);
ALTER TABLE trips ADD COLUMN seats_needed integer;
ALTER TABLE trips ADD COLUMN status varchar(50) default 'Open';
