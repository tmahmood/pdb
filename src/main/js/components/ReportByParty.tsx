import * as React from 'react';
import {Table, Row, Col} from 'reactstrap';
import PartyReportTable from "./PartyReportTable";

interface IReportByPartyState {
    dataGroupedByRole: any,
    allTotal: any
}

class ReportByParty extends React.Component<any, IReportByPartyState> {

    readonly state: IReportByPartyState = {
        dataGroupedByRole: {},
        allTotal: {}
    };

    getRoles() {
        return {
            "AL": {Male: 0, Female: 0},
            "BNP": {Male: 0, Female: 0},
            "JP": {Male: 0, Female: 0},
            "NonParty": {Male: 0, Female: 0},
            "WPB": {Male: 0, Female: 0},
            "JASAD": {Male: 0, Female: 0},
            "CPB": {Male: 0, Female: 0},
        };
    }

    componentWillReceiveProps(nextProps: any) {
        var props = nextProps;
        if (props.reportData.forEach === undefined) {
            return;
        }
        // TODO: Remember to get the list from database
        let groupedData: any = {
            "FELLOWSHIP": this.getRoles(),
            "NJSJ": this.getRoles(),
            "PARTY_TRAINING": this.getRoles(),
            "MNE": this.getRoles(),
        };
        // let dataGroupedByEvents:any = {};
        let allTotal: any = this.getRoles();
        props.reportData.forEach((element: any) => {
            let role = element.roleName.replace('ROLE_TEAM_', '');
            let partyName = element["party.name"];
            groupedData[role][partyName][element.gender] += element.count;
            allTotal[partyName][element.gender] += element.count;
            // if (!(dataGroupedByEvents.hasOwnProperty(element.eventName))) {
            //     dataGroupedByEvents[element.eventName] = this.getRoles();
            // }
            // dataGroupedByEvents[element.eventName][element['party.name']][element.gender] += element.count;
        });
        this.setState({
            dataGroupedByRole: groupedData,
            allTotal: allTotal
            // dataGroupedByEvents: dataGroupedByEvents,
        });
    }

    public render() {
        const listing = this.state.dataGroupedByRole && Object.keys(this.state.dataGroupedByRole).map((key: any, index: number) => {
            return <PartyReportTable tableKey={key} data={this.state.dataGroupedByRole[key]} printHeader={index == 0}/>
        });
        return <React.Fragment>
            {listing}
            <PartyReportTable tableKey="Total" data={this.state.allTotal} printHeader={false} size={3}/>
        </React.Fragment>
    }
}

export default ReportByParty;
