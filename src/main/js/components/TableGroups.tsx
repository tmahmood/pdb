import * as React from 'react';
import TableGroup from './TableGroup';
import {Row} from 'reactstrap';

class TableGroups extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        var parent:any = this;
        return this.props.dataGroups.map((group:any) => {
            return <Row>{group.size.map((size:number, index:number) => {
                    return <TableGroup source={parent.props.source}
                                   rows={group.rows[index]} size={size}
                                   updateRejectedRow={parent.props.updateRejectedRow}
                                   getRejected={parent.props.getRejected} />
                    })
            }</Row>
        })
    }
}

export default TableGroups;

