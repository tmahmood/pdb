import * as React from 'react';
import { Row } from 'reactstrap';
import TableGroup from './TableGroup';

class TableGroups extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        const parent: any = this;
        const key = "table_groups_some_data_";
        return this.props.dataGroups.map((group: any, index: number) => {
            return <Row key={key + index}>{group.size.map((size: number, indexInner: number) => {
                return <TableGroup source={parent.props.source} key={key + '_inner_' + indexInner + '_' + group.rows[indexInner]}
                    rows={group.rows[indexInner]} size={size}
                    updateRejectedRow={parent.props.updateRejectedRow} fixedSize={this.props.fixedSize || false}
                    getRejected={parent.props.getRejected} />
            })
            }</Row>
        })
    }
}

export default TableGroups;

