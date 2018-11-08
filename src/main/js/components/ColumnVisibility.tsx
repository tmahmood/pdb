import * as React from 'react';
import { Button, ButtonGroup, Col, Row } from 'reactstrap';

const TEAM = 1;
const STAT = 2;
const ACTN = 4;
const ENAM = 8;
const EDAT = 16;
const NAME = 32;
const DESG = 64;
const PRTY = 128;
const ORGN = 256;
const COMT = 512;
const DIVS = 1024;
const DIST = 1 << 11;
const UPZL = 1 << 12;
const THAN = 1 << 13;
const CICR = 1 << 14;
const MUNC = 1 << 15;
const UNIN = 1 << 16;
const WARD = 1 << 17;
const AGE_ = 1 << 18;
const GEND = 1 << 19;
const PHON = 1 << 20;
const EMAL = 1 << 21;
const USER = 1 << 22;
const INST = 1 << 23;
const PTID = 1 << 24;
const EEDT = 1 << 25;

class ColumnVisibility extends React.Component<any, any> {

    render() {
        const parent = this;
        const props = this.props;
        return <Col md={12} className="makeColumnCompact">
                    <ButtonGroup>
                        <Button color="secondary" size="sm" value={PTID} onClick={props.onHideColumnClick} active={props.checkField(PTID)}>ID</Button>
                        <Button color="secondary" size="sm" value={TEAM} onClick={props.onHideColumnClick} active={props.checkField(TEAM)}>team</Button>
                        <Button color="secondary" size="sm" value={STAT} onClick={props.onHideColumnClick} active={props.checkField(STAT)}>status</Button>
                        <Button color="secondary" size="sm" value={ACTN} onClick={props.onHideColumnClick} active={props.checkField(ACTN)}>action</Button>
                        <Button color="secondary" size="sm" value={USER} onClick={props.onHideColumnClick} active={props.checkField(USER)}>user</Button>
                    </ButtonGroup>{' '}
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={ENAM} active={props.checkField(ENAM)}>event</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={EDAT} active={props.checkField(EDAT)}>date</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={EEDT}
                                active={props.checkField(EEDT)}>edate</Button>
                    </ButtonGroup>{' '}
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={NAME} active={props.checkField(NAME)}>name</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={AGE_} active={props.checkField(AGE_)}>age</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={GEND} active={props.checkField(GEND)}>gender</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={PHON} active={props.checkField(PHON)}>phone</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={EMAL} active={props.checkField(EMAL)}>email</Button>
                    </ButtonGroup>{' '}
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={DESG} active={props.checkField(DESG)}>desig</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={PRTY} active={props.checkField(PRTY)}>party</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={ORGN} active={props.checkField(ORGN)}>org</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={COMT} active={props.checkField(COMT)}>com</Button>
                    </ButtonGroup>{' '}
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={DIVS} active={props.checkField(DIVS)}>division</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={DIST} active={props.checkField(DIST)}>dis</Button>
                    </ButtonGroup>{' '}
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={UPZL} active={props.checkField(UPZL)}>upz</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={THAN} active={props.checkField(THAN)}>thn</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={UNIN} active={props.checkField(UNIN)}>uni</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={WARD} active={props.checkField(WARD)}>wrd</Button>
                    </ButtonGroup>{' '}
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={CICR} active={props.checkField(CICR)}>citycorp</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={MUNC} active={props.checkField(MUNC)}>munici</Button>
                        <Button color="secondary" size="sm" onClick={props.onHideColumnClick} value={INST} active={props.checkField(INST)}>institute</Button>
                    </ButtonGroup>
                </Col>
    }
}
export default ColumnVisibility;
