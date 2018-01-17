import * as React from 'react';
class DistrictView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        return this.props.locations !== null && this.props.locations[this.props.divisionId]
                   .locations[this.props.districtId]
                   .name
    }
}

export default DistrictView;

