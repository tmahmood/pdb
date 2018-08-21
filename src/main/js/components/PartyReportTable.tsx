
import * as React from 'react';
import { Table, Col } from 'reactstrap';

class PartyReportTable extends React.Component<any, any> {

    public render() {
        const props = this.props;
        let totalMale = 0;
        let totalFemale = 0;
        let cs = props.printHeader ? 4 : 3;

        return <Col md={props.printHeader ? 3 : 2}>
            <Table bordered size="sm" className="smallTable fixedSizeTable">
                <thead>
                    <tr>
                        <th colSpan={cs}>{props.tableKey}</th>
                    </tr>
                    <tr>
                        {props.printHeader && <th></th>}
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
                            {props.printHeader && <th scope="row">{key}</th>}
                            <td>{party.Male}</td>
                            <td>{party.Female}</td>
                            <th>{party.Male + party.Female}</th>
                        </tr>
                    })}
                </tbody>
                <tfoot>
                    <tr>
                        {props.printHeader && <th></th>}
                        <th>{totalMale}</th>
                        <th>{totalFemale}</th>
                        <th>{totalMale + totalFemale}</th>
                    </tr>
                </tfoot>
            </Table>
        </Col>
    }
}

export default PartyReportTable;