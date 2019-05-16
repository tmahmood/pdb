import * as React from "react";
import {useEffect, useState} from "react";
import EventListing from "./EventListing";
import {Popover, PopoverBody} from "reactstrap";

interface IParticipantEventView {
    phone: string,
    eventsUrl: string,
    show?: boolean
}

const ParticipantEventView = (props: IParticipantEventView) => {
    let [eventListByPhone, setEventListByPhone] = useState();
    let [showing, setShowing] = useState(props.show !== undefined ? props.show : false);
    useEffect(() => {
        if (props.phone !== undefined) {
            setEventListByPhone(`${props.eventsUrl}/eventsByParticipantPhone/${props.phone}`);
            setShowing(true);
        }
    }, [props.phone, props.show]);
    const toggle = () => setShowing(!showing);
    return <span>
        {props.phone &&
        <Popover isOpen={showing} toggle={toggle} backdrop={true} size="lg" target={'btn_' + props.phone}>
            <PopoverBody>
                <EventListing url={eventListByPhone}/>
            </PopoverBody>
        </Popover>}
    </span>
};

export default ParticipantEventView;
