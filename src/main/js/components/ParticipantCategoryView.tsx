import {useEffect, useState} from "react";
import * as React from "react";
import {Button, Col, Row, Table} from "reactstrap";
import ErrorBoundary from "./ErrorBoundary";
import ReactTable from "react-table";
import ParticipantEventView from "./ParticipantEventView";

const ParticipantCategoryView = (props: any) => {
    const [attendances, setParticipantAttendances] = useState();
    const [participantPhone, setParticipantPhone] = useState();
    const [showEvents, setShowEvents] = useState(false);
    const onButtonClicked = (ev: any) => {
        setParticipantPhone(ev.target.value);
        setShowEvents(true);
    };
    useEffect(() => {
        fetch(props.apiLinks.participantCategoryAttendance, {credentials: "include"})
            .then(response => response.json())
            .then(data => data._embedded.participantAttendances)
            .then(data => setParticipantAttendances(data));
        return;
    }, []);
    let cols = [];
    cols.push({Header: 'Name', accessor: 'name', width: 440});
    cols.push({Header: 'Phone', width: 220, accessor: 'phone'});
    cols.push({Header: 'Party', width: 120, accessor: 'partyName'});
    cols.push({
        Header: 'Master Trainer', width: 150, accessor: 'masterTrainer',
        Cell: (cellData: any) => cellData.original.masterTrainer ? 'Yes' : "No"
    });
    cols.push({
        Header: 'Fellow', width: 80, accessor: 'fellow',
        Cell: (cellData: any) => cellData.original.fellow ? 'Yes' : "No"
    });
    cols.push({Header: 'Attendance', width: 140, accessor: 'attendance'});
    cols.push({
        Header: 'Action',
        width: 140,
        Cell: (cellData: any) => <Button size="sm" onClick={onButtonClicked}
                                         id={'btn_' + cellData.original.phone}
                                         value={cellData.original.phone}>Events
        </Button>
    });
    return (
        <Row className="addSomeSpace">
            <Col md={12}>
                <ErrorBoundary>
                    <ReactTable data={attendances} className="-highlight" columns={cols}
                                style={{height: "600px", width: "100%"}}
                    />
                </ErrorBoundary>
            </Col>
            <ParticipantEventView phone={participantPhone} eventsUrl={props.apiLinks.events} show={showEvents}/>
        </Row>);
};

export default ParticipantCategoryView;