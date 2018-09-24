import * as React from 'react';
import ReactTable from 'react-table';
import { Input, Button, Col, Row, Form, Table } from 'reactstrap';
import FormFields from 'reactjs_dynamic_form';
import PartyReportTable from './PartyReportTable';
type State = typeof initialState;
const initialState = {
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    years: [2016],
    whatChanged: {},
    dataGroupedByRole: {},
    allTotal: {}
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

class Report extends React.Component<any, State> {
    readonly state: any = initialState;


    generateReportClick = (ev: any) => {
        this.fetchReportForGivenMonth();
    }

    getRoles() {
        return {
            "FELLOWSHIP": { Male: 0, Female: 0 },
            "NJSJ": { Male: 0, Female: 0 },
            "PARTY_TRAINING": { Male: 0, Female: 0 },
            "MNE": { Male: 0, Female: 0 },
        };
    }

    fetchReportForGivenMonth() {
        const month = this.state.month;
        const year = this.state.year;
        let ts: number = new Date(Date.UTC(year, month)).getTime();
        let url: string = this.props.apiLinks['reporting'] + '?month=' + ts;
        fetch(url, { credentials: 'include' })
            .then(response => response.json())
            .then(responseData => {
                let groupedData: any = {
                    "AL": this.getRoles(),
                    "BNP": this.getRoles(),
                    "JP": this.getRoles(),
                    "NonParty": this.getRoles(),
                    "WPB": this.getRoles(),
                    "JASAD": this.getRoles(),
                    "CPB": this.getRoles(),
                };
                let allTotal: any = this.getRoles();
                if (responseData) {
                    responseData.forEach((element: any) => {
                        let role = element.roleName.replace('ROLE_TEAM_', '');
                        let partyName = element["party.name"];
                        groupedData[partyName][role][element.gender] = element.count;
                        allTotal[role][element.gender] += element.count;
                    });
                }
                this.setState({
                    dataGroupedByRole: groupedData,
                    allTotal: allTotal
                });
            });
    }

    componentWillMount() {
        let years: number[] = this.state.years;
        for (let i = years[0] + 1; i <= new Date().getFullYear(); i++) {
            years.push(i);
        }
        this.setState({ years });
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
                    options: this.state.years.map((year: number) => {
                        return { label: year, value: year }
                    }),
                    value: this.state.years.find((x: number) => x === this.state.year.value),
                }],
                size: [6, 6],
            }]
        };
    }

    public render() {
        const listing = this.state.dataGroupedByRole && Object.keys(this.state.dataGroupedByRole).map((key: any, index: number) => {
            return <PartyReportTable tableKey={key} data={this.state.dataGroupedByRole[key]} />
        });
        return <React.Fragment>
            <Row>
                <Col size={11}>
                    <Form key="ReportMonthSelectForm">
                        <FormFields fields={this.getFields()} key="reportAtMonth" />
                    </Form>
                </Col>
                <Col size={1}>
                    <Button onClick={this.generateReportClick} color="primary">
                        Get Report</Button>
                </Col>
            </Row>
            <Row>
                {listing}
                <Table bordered size="sm" className="smallTable fixedSizeTable">
                    <PartyReportTable tableKey="Total" data={this.state.allTotal} printHeader={false} />
                </Table>
            </Row>
        </React.Fragment>
    }
}
export default Report;