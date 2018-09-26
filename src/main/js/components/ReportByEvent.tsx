import * as React from 'react';
import {Table, Row, Col} from 'reactstrap';
import PartyReportTable from "./PartyReportTable";

interface IReportByPartyState {
    dataGroupedByEvents: any,
}

class ReportByEvent extends React.Component<any, IReportByPartyState> {

    readonly state: IReportByPartyState = {
        dataGroupedByEvents: {},
    };

    getRoles(ev: string) {
        let s: any = {};
        s[ev] = {Male: 0, Female: 0};
        return s;
    }

    componentWillReceiveProps(nextProps: any) {
        var props = nextProps;
        if (props.reportData.forEach === undefined) {
            return;
        }
        // TODO: Remember to get the list from database
        let groupedData: any = {};
        let totalData: any = {
            Male: 0,
            Female: 0,
        }
        props.reportData.forEach((element: any) => {
            // skip unless no team selected
            if (props.team && element.roleName != props.team) {
                return;
            }
            let role = element.roleName.replace('ROLE_TEAM_', '');
            let partyName = element["party.name"];
            if (!(groupedData.hasOwnProperty(partyName))) {
                groupedData[partyName] = this.getRoles(element.eventName);
            }

            if (!(groupedData[partyName].hasOwnProperty(element.eventName))) {
                groupedData[partyName][element.eventName] = {Male: 0, Female: 0};
            }
            groupedData[partyName][element.eventName][element.gender] += element.count;
            totalData[element.gender] += element.count;
        });
        this.setState({
            dataGroupedByEvents: groupedData,
        });
    }

    public render() {
        const listing = this.state.dataGroupedByEvents && Object.keys(this.state.dataGroupedByEvents).map((key: any, index: number) => {
            return <PartyReportTable tableKey={key} data={this.state.dataGroupedByEvents[key]} printHeader={true}
                                     size={12}/>
        });
        return <React.Fragment>
            {listing}
        </React.Fragment>
    }
}

export default ReportByEvent;
