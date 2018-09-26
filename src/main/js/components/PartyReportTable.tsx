
import * as React from 'react';
import {Table, Row, Col} from 'reactstrap';

class PartyReportTable extends React.Component<any, any> {

    public render() {
        const props = this.props;
        let totalMale = 0;
        let totalFemale = 0;
        let cs = props.printHeader ? 3 : 4;

        return <Col md={props.size ? props.size : props.printHeader ? 3 : 2}>
            <Table bordered size="sm" className="smallTable fixedSizeTable">
                <thead>
                <tr>{props.printHeader && <th/>}
                    <th colSpan={cs}>{props.tableKey}</th>
                </tr>
                </thead>
                <tbody>
                {Object.keys(props.data).map((key: any) => {
                    const party = props.data[key]
                    totalFemale += party.Female;
                    totalMale += party.Male;
                    return <tr>
                        {props.printHeader && <th>{key}</th>}
                        <td className="numbersOnRight">{party.Male}</td>
                        <td className="numbersOnRight">{party.Female}</td>
                        <td className="numbersOnRight">{party.Male + party.Female}</td>
                    </tr>
                })}
                </tbody>
                <tfoot>
                <tr className="numbersOnRight">
                    {props.printHeader && <th/>}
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