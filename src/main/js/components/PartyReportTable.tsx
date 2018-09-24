
import * as React from 'react';
import { Table, Col } from 'reactstrap';

class PartyReportTable extends React.Component<any, any> {

    public render() {
        const props = this.props;
        let totalMale = 0;
        let totalFemale = 0;
        let cs = 3;

        return <React.Fragment>
                <thead>
                    <tr>
                        <th colSpan={cs}>{props.tableKey}</th>
                    </tr>
                    <tr>
                        <th>Male</th>
                        <th>Female</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {Object.keys(props.data).map((key: any) => {
                        const party = props.data[key]
                        totalFemale += party.Female;
                        totalMale += party.Male;
                        return <tr>
                            <td>{party.Male}</td>
                            <td>{party.Female}</td>
                            <th>{party.Male + party.Female}</th>
                        </tr>
                    })}
                </tbody>
                <tfoot>
                    <tr>
                        <th>{totalMale}</th>
                        <th>{totalFemale}</th>
                        <th>{totalMale + totalFemale}</th>
                    </tr>
                </tfoot>
        </React.Fragment>
    }
}

export default PartyReportTable;