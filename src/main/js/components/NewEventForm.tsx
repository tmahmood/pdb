/* tslint:disable:no-bitwise */

import * as React from 'react';
import FormFields from 'reactjs_dynamic_form';
import {Alert, Button, Form} from 'reactstrap';
import {DefaultEventFormState} from "./Common";

class NewEventForm extends React.Component<any, any> {


    constructor(props: any) {
        super(props);
        this.state = DefaultEventFormState();
    }

    public updateCurrentFieldWithValue = (field: any, field_value: any, opt: any, _original: any) => {
        let val = field_value;
        const c = this.state.current;
        const s = this.state.selectedValues;
        let selectedOptions = this.state.selectedOptions;
        let whatChanged = '';
        if (val === undefined) {
            c[field.target.name] = field.target.value;
            whatChanged = field.target.name;
        } else {
            c[field] = val;
            whatChanged = field;
        }
        selectedOptions[whatChanged] = opt;
        this.setState({
            current: c,
            whatChanged,
            selectedValues: s,
            selectedOptions: selectedOptions,
        });
    };

    render() {
        let props = this.props;
        let state = this.state;
        const fields = {
            defaults: {
                headers: {credentials: "include"},
                update: this.updateCurrentFieldWithValue,
                listing: (json: any) => {
                    const ky = Object.keys(json._embedded)[0];
                    return json._embedded[ky];
                },
                whatChanged: state.whatChanged,
                inline: false,
                size: "sm"
            },
            layout: [
                {
                    fields: [
                        {caption: "Event", field: "eventName", fieldType: "text", value: state.current.eventName},
                        {
                            caption: 'Team',
                            changeCondition: () => {
                                return ['all'].indexOf(state.whatChanged) >= 0;
                            },
                            clearable: true,
                            field: 'roleName',
                            fieldType: 'select',
                            optionFunc: (team: any) => {
                                return {
                                    label: team.teamName,
                                    value: team.roleName
                                }
                            },
                            source: () => {
                                return props.apiLinks.teams
                            },
                            value: state.current.roleName,
                        }

                    ], size: [6, 6]
                },
                {
                    fields: [
                        {
                            caption: "Event Start Date",
                            field: "eventDate",
                            fieldType: "date",
                            value: state.current.eventDate
                        },
                        {
                            caption: "Event End Date",
                            field: "eventEndDate",
                            fieldType: "date",
                            value: state.current.eventEndDate
                        },
                    ], size: [6, 6]
                },
                {
                    fields: [
                        {
                            caption: 'District',
                            changeCondition: () => {
                                return ['all'].indexOf(state.whatChanged) >= 0;
                            },
                            clearable: true,
                            field: 'district',
                            fieldType: 'select',
                            optionFunc: (district: any) => {
                                return {
                                    label: district.name,
                                    value: district._links.self.href
                                }
                            },
                            source: () => {
                                return props.apiLinks.districts
                            },
                            value: state.current.district,
                        }, {
                            caption: 'Party',
                            changeCondition: () => {
                                return ['all'].indexOf(state.whatChanged) >= 0;
                            },
                            clearable: true,
                            field: 'party',
                            fieldType: 'select',
                            optionFunc: (party: any) => {
                                return {
                                    label: party.name,
                                    value: party._links.self.href
                                }
                            },
                            source: () => {
                                return props.apiLinks.parties
                            },
                            value: state.current.party,
                        }, {
                            caption: "Organizer",
                            field: "organizer",
                            fieldType: "text",
                            value: state.current.organizer
                        },
                    ], size: [4, 4, 4]
                }
            ]
        };
        return <React.Fragment>
            <Alert isOpen={state.hasError} color="danger" className="fixed-top">{state.message}</Alert>
            <Alert isOpen={state.notice.message !== null} className="fixed-top" color={state.notice.color}>
                {state.notice.message}
            </Alert>
            <Alert isOpen={state.resetting} color="secondary">Resetting form, please wait!</Alert>
            {!state.resetting &&
            <React.Fragment>
                <Form key="EventInputForm">
                    <FormFields fields={fields} key="whateverItWas"/>
                </Form>
                <hr/>
                <Button size="lg" color="success"
                        onClick={this.handleSaveEventClick}>
                    Save Event
                </Button>{' '}
                {props.id && <Button size="lg" color="danger" onClick={props.doneEditing}>Cancel</Button>}
            </React.Fragment>}
        </React.Fragment>
    }

    handleSaveEventClick = (ev: any) => {
        let state = this.state;
        let current = state.current;
        const basicDetailsStatus = [
            {status: [null, ''].indexOf(current.eventName) < 0, msg: "Event name"},
            {status: [null, ''].indexOf(current.eventDate) < 0, msg: "Event Date"},
            {status: [null, ''].indexOf(current.eventEndDate) < 0, msg: "Event End Date"},
            {status: [null, ''].indexOf(current.roleName) < 0, msg: "Team"},
            {status: [null, ''].indexOf(current.district) < 0, msg: "District"},
            {status: [null, ''].indexOf(current.party) < 0, msg: "Party"},
        ];
        const errors = basicDetailsStatus.filter(x => x.status === false).map(x => x.msg).join(", ");
        if (errors.length !== 0) {
            this.setState({
                hasError: true, message: "Missing " + errors
            });
            return;
        }
        for (let ii in this.props.userDetails.roles) {
            let role = this.props.userDetails.roles[ii];
            if (role.startsWith("ROLE_ENTRY")) {
                current.region = role;
                break;
            }
        }
        // fields are not empty, now check other constraints
        // end date should not be less than start date
        let startDate = Date.parse(current.eventDate);
        let endDate = Date.parse(current.eventEndDate);
        if (endDate < startDate) {
            this.setState({
                hasError: true, message: "Event End date is set to earlier then starting date"
            });
            return;
        }
        let parent = this;
        current.eventFullName = `${current.eventName}_${state.selectedOptions.district.label}_${state.selectedOptions.party.label}`;
        fetch(this.props.apiLinks.events, {
            body: JSON.stringify(current),
            credentials: 'include',
            headers: {'Content-Type': 'application/json'},
            method: 'post',
        })
            .then(
                (response: any) => {
                if (response.url.endsWith('login')) {
                    parent.setState({
                        hasError: true,
                        message: "You've been logged out, please re-login in another window and try to save again"
                    });
                } else {
                    return response.json();
                }
            })
            .then(json => {
                // once event is saved, we want to provide status of the process
                // if data is saved correctly we'll show a success notice,
                // otherwise error notification
                if ('cause' in json) {
                    let msg = "Failed to save. This the error I got: " + json['cause']['message'];
                    if (json['cause']['message'] == 'could not execute statement') {
                        msg = "Event with same name and date exists, Please check."
                    }
                    parent.setState({
                        hasError: true,
                        message: msg
                    });
                } else {
                    // all good, we'll show a success notice for few seconds
                    // and reset the form
                    parent.setState({
                        hasError: false, message: null, resetting: true,
                        notice: {color: "success", message: "New event created"},
                    }, () => {
                        setTimeout(() => {
                            parent.setState(DefaultEventFormState(), () => {
                                if (this.props.id) {
                                    this.props.doneEditing(json);
                                } else {
                                    this.props.history.push('/events-create');
                                    this.forceUpdate();
                                }
                            });
                        }, 2000);
                    });
                }
            });
    };
}

export default NewEventForm;
