import * as React from 'react';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter } from 'reactstrap';

class ConfirmAction extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.toggle = this.toggle.bind(this);
        this.confirmDelete = this.confirmDelete.bind(this);
        this.state = {
          modal: false
        }
    }

    toggle() {
      this.setState({
        modal: !this.state.modal
      });
    }

    confirmDelete() {
      this.setState({
        modal: false
      });
      const props = this.props;
      props.confirmAction(props.index, props.action, props.extra);
    }

    render() {
        const props = this.props;
        return (<React.Fragment>
                <Button id={props.elmId} onClick={this.toggle} color="danger" size="sm">
                    {props.title}
                </Button>
                <Modal isOpen={this.state.modal} toggle={this.toggle}>
                      <ModalHeader toggle={this.toggle}>{props.header}</ModalHeader>
                      <ModalBody>
                        {props.body}
                      </ModalBody>
                      <ModalFooter>
                        <Button color="danger" onClick={this.confirmDelete}>{props.btnConfirm}</Button>{' '}
                        <Button color="secondary" onClick={this.toggle}>Cancel</Button>
                      </ModalFooter>
                    </Modal>
            </React.Fragment>
        );
    }
}
export default ConfirmAction;

