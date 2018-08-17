import * as React from 'react';
import ReactTable from 'react-table';
import { Input, Button, Col, Row, Form } from 'reactstrap';
import FormFields from 'reactjs_dynamic_form';
type State = typeof initialState;
const initialState = {
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    whatChanged: {}
}

const MIN_YEAR = 2016;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const YEARS = [2016, 2017, 2018];

class Report extends React.Component<State, any> {
    readonly state: any = initialState;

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

    public render() {
        let years:any = {}
        for(let i=MIN_YEAR; i < new Date().getFullYear(); i++) {
            years[i] = i;
        }
        const fields = {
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
                        return { label: month, value: index}
                    }),
                    value: MONTHS.find(x => x === this.state.month.value),
                },{
                    caption: "Year", field: "reportYear",
                    clearable: true,
                    fieldType: "select",
                    update: this.updateYearSelected,
                    options: years,
                    value: years.find(x => x === this.state.year.value),
                }],
                size: [6, 6],
            }]
        };
        return <Row>
            <Col size={12}>
                <Form key="ReportMonthSelectForm">
                    <FormFields fields={fields} key="reportAtMonth" />
                </Form>
            </Col>
        </Row>
    }
}
export default Report;