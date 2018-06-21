import * as React from 'react';

class CityCorpView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        if (this.props.cityCorps === null) {
            return '';
        }
        if (this.props.citycorporationId === 0) {
            return '-';
        }
        return this.props.cityCorps[this.props.divisionId]
                   .citycorporations[this.props.citycorporationId]
                   .name;
    }
}

export default CityCorpView;

