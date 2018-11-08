import * as React from 'react';

class SimpleDate extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render(){
        if (this.props.date == null) {
            return 'N/A';
        }
        const date: any = new Date(this.props.date);
        return date.toDateString();
    }
}
export default SimpleDate;


