import * as React from "react";
import {useEffect, useState} from "react";
import EventListing from "./EventListing";
import {Modal, ModalBody, ModalHeader} from "reactstrap";

interface IParticipantEventView {
    phone: string,
    eventsUrl: string,
}

const ParticipantEventView = (props: IParticipantEventView) => {
    let [eventListByPhone, setEventListByPhone] = useState();
    let [showing, setShowing] = useState(false);
    useEffect(() => {
        if (props.phone !== undefined) {
            setEventListByPhone(`${props.eventsUrl}/search/eventsByParticipantPhone?phone=${props.phone}`);
            setShowing(true);
        }
    }, [props.phone]);
    const toggle = () => setShowing(!showing);
    return <Modal isOpen={showing} toggle={toggle} backdrop={true} size="lg">
        <ModalHeader toggle={toggle}>Events</ModalHeader>
        <ModalBody>
            <EventListing url={eventListByPhone}/>
        </ModalBody>
    </Modal>
};

export default ParticipantEventView;
