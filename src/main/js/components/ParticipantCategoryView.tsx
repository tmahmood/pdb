import {useEffect, useState} from "react";
import * as React from "react";
import {Col, Row, Table} from "reactstrap";
import ErrorBoundary from "./ErrorBoundary";
import ReactTable from "react-table";

const ParticipantCategoryView = (props: any) => {
    const [attendances, setParticipantAttendances] = useState();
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
    return (
        <Row className="addSomeSpace">
            <Col md={12}>
                <ErrorBoundary>
                    <ReactTable data={attendances} className="-highlight" columns={cols}
                                style={{height: "600px"}}
                    />
                </ErrorBoundary>
            </Col>
        </Row>);
};

export default ParticipantCategoryView;