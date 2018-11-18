import * as React from 'react';
import ReactTable from 'react-table';
import { Input, Button, Col, Row, Form, Table } from 'reactstrap';
import FormFields from 'reactjs_dynamic_form';
import PartyReportTable from './PartyReportTable';
import TeamList from './TeamList';
import ReportByParty from "./ReportByParty";
import ReportByEvent from "./ReportByEvent";
type State = typeof initialState;
const initialState = {
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    years: [2016],
    whatChanged: {},
    reportData: {},
    dataGroupedByEvents: {},
    selectedTeam: '',
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

class Report extends React.Component<any, State> {
    readonly state: any = initialState;


    generateReportClick = (ev: any) => {
        this.fetchReportForGivenMonth();
    };

    public updateTeamSelected = (lbl: string, value: string) => {
        this.setState({
            selectedTeam: value
        });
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

    getGenderDict() {
        return {
            Male: 0,
            Female: 0
        }
    }

    fetchReportForGivenMonth() {
        const month = this.state.month;
        const year = this.state.year;
        let ts: number = new Date(Date.UTC(year, month)).getTime();
        let url: string = this.props.apiLinks['teamReporting'] + '?month=' + ts;
        fetch(url, { credentials: 'include' })
            .then(response => response.json())
            .then(responseData => {
                this.setState({
                    reportData: responseData
                })
            });
    }

    componentWillMount() {
        if(this.state.years.length == 1) {
            let years: number[] = this.state.years;
            for (let i = years[0] + 1; i <= new Date().getFullYear(); i++) {
                years.push(i);
            }
            this.setState({ years });
        }
        this.fetchReportForGivenMonth();
    }

    updateMonthSelected = (lbl: any, val: any) => {
        this.setState({
            month: val
        });
    }

    updateYearSelected = (lbl: any, val: any) => {
        this.setState({
            year: val
        });
    }

    getFields() {
        return {
            defaults: {
                headers: { credentials: "include" },
                whatChanged: this.state.whatChanged,
                inline: true
            },
            layout: [{
                fields: [{
                    caption: "Month", field: "reportMonth",
                    clearable: true,
                    fieldType: "select",
                    update: this.updateMonthSelected,
                    options: MONTHS.map((month, index) => {
                        return { label: month, value: index }
                    }),
                    value: MONTHS.find(x => x === this.state.month.value),
                }, {
                    caption: "Year", field: "reportYear",
                    clearable: true,
                    fieldType: "select",
                    update: this.updateYearSelected,
                    options: this.getYears(),
                    value: this.state.years.find((x: number) => x === this.state.year.value),
                }],
                size: [6, 6],
            }]
        };
    }

    public render() {
        const eventListing = this.state.dataGroupedByEvents && Object.keys(this.state.dataGroupedByEvents).map((key: any, index: number) => {
            return <PartyReportTable tableKey={key} data={this.state.dataGroupedByEvents[key]}
                                     printHeader={index % 4 === 0}/>
        });
        return <React.Fragment>
            <Row>
                <Col md={8}>
                    <Form key="ReportMonthSelectForm">
                        <FormFields fields={this.getFields()} key="reportAtMonth" />
                    </Form>
                </Col>
                <Col md={1}>
                    <Button onClick={this.generateReportClick} color="primary">
                        Get Report</Button>
                </Col>
            </Row>
            <Row>
                {this.state.reportData &&
                <ReportByParty reportData={this.state.reportData} team={this.state.selectedTeam} {...this.props} />}
            </Row>
            <Row>
                <Col md={3}>
                    <TeamList {...this.props} onChange={this.updateTeamSelected}/>
                </Col>
                <Col md={9}/>
            </Row>
            <Row>
                {this.state.reportData &&
                <ReportByEvent reportData={this.state.reportData} team={this.state.selectedTeam} {...this.props} />}
            </Row>
        </React.Fragment>
    }

    private getYears() {
        return this.state.years.map((year: number) => {
            return { label: year, value: year }
        })
    }
}
export default Report;