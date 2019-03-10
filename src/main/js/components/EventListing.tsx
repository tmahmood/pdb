import * as React from 'react';
import {useEffect, useState} from "react";
import {Col, Row} from "reactstrap";
import ErrorBoundary from "./ErrorBoundary";
import ReactTable from "react-table";
import FetchTextFromUrl from "./FetchTextFromUrl";

const EventListing = (props: any) => {
    let [events, setEvents] = useState([]);
    let [loading, setLoading] = useState(false);
    let [limit, setLimit] = useState(20);
    let [pages, setPages] = useState(1);
    useEffect(() => {
        setLoading(true);
        fetch(props.apiLinks.eventsByRegion)
            .then(response => response.json())
            .then(data => setEvents(data._embedded.events))
            .then(() => setLoading(false));
    }, []);

    let cols = [];
    cols.push({Header: 'Id', width: 80, Cell: (cellInfo: any) => cellInfo.original._links.self.href.split('/').pop()});
    cols.push({Header: 'Event Name', accessor: 'eventName', width: 440});
    cols.push({
        Header: 'Team', width: 180, accessor: 'roleName',
        Cell: (cellInfo: any) => cellInfo.value == null ? '' : cellInfo.value.replace("ROLE_TEAM_", '')
    });
    cols.push({Header: 'Event Date', width: 120, accessor: 'eventDate'});
    cols.push({Header: 'Event End Date', width: 120, accessor: 'eventEndDate'});
    cols.push({Header: 'Organizer', width: 80, accessor: 'organizer'});
    cols.push({
        Header: 'Party', width: 80,
        Cell: (cellInfo: any) => (<ErrorBoundary>
            <FetchTextFromUrl url={cellInfo.original._links.party.href}
                              fieldValue={(data: any) => data.name}/>
        </ErrorBoundary>)
    });
    cols.push({
        Header: 'District', width: 80,
        Cell: (cellInfo: any) => (<ErrorBoundary>
            <FetchTextFromUrl url={cellInfo.original._links.district.href}
                              fieldValue={(data: any) => data.name}/>
        </ErrorBoundary>)
    });
    return (
        <Row className="addSomeSpace">
            <Col md={12}>
                <ErrorBoundary>
                    <ReactTable data={events} className="-highlight"
                                loading={loading} columns={cols} pages={pages}
                                style={{height: "600px"}}
                                defaultPageSize={limit} onFetchData={this.fetchData} manual={true}
                    />
                </ErrorBoundary>
            </Col>
        </Row>
    );
};

export default EventListing;

