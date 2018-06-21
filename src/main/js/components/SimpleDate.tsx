import * as React from 'react';

class SimpleDate extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render(){
        const date: any = new Date(this.props.date)
        return date.toDateString();
    }
}
export default SimpleDate;


