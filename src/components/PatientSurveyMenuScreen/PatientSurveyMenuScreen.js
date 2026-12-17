import React from 'react'
import { useHistory,  Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "@material-ui/core/Button";
import ButtonGroup from '@material-ui/core/ButtonGroup';
import PersonIcon from '@material-ui/icons/Person';
import { getLsData } from '../../service/lsencryption';
var compcolor = getLsData('componentbgcolor')

const PatientSurveyMenuScreen = () => {
  const [t] = useTranslation();
  var history = useHistory();

  const gotorate = () => {
    // console.log('gotorate')
    history.push('/layout/survey')
  }
  const gotohome = () => {
    // console.log('gotorate')
    history.push('/layout')
  }

  let patientId = '';
  if (getLsData('patientobj')) {
    patientId = getLsData('patientobj').id;
  }

  return (
    <div className="patientMenuScreenDivWrap">
      <div className="userSpanDiv">
        <span>{t('User')}: {patientId}</span>
      </div>
      <div className="myProfileWrap">
        <Link onClick={()=>{history.push({
          pathname:"/layout/UserProfile",
          state:{
            prevPage:"patientprofile"
          }}
          )}}>
          <PersonIcon />
          <p>{t('My Profile')}</p>
        </Link>
      </div>
      <div className="patientMenuScreenDiv">

        <ButtonGroup
          orientation="vertical"
          aria-label="vertical contained button group"
          variant="contained"
        >
          <Button
            type="button"
            className="patientMenuBtn"
            variant="contained"
            style={{ background: '#d19c23' }}
            color="primary"
            onClick={() => history.push('/layout/patientsurveylist')}

          >
            {t('Report a survey')}
          </Button>
          <Button
            type="button"
            className="patientMenuBtn"
            variant="contained"
            style={{ background: '#d19c23' }}
            color="primary"
            onClick={() => history.push('/layout/patientsurveyreportlist')}
          >
            {t('Summary of my survey')}
          </Button>
          {/* <Button
            type="button"
            className="patientMenuBtn"
            variant="contained"
            style={{ background: '#d19c23' }}
            color="primary"
            onClick={() => gotorate()}
          >
            {t('Rate our quality')}
          </Button> */}
          <Button
            type="button"
            className="patientMenuBtn"
            variant="contained"
            style={{ background: '#ffffff', color: "#000000" }}
            onClick={() => gotohome()}
          >
            {t('Exit user')}
          </Button>
        </ButtonGroup>
      </div>
    </div>
  )
}

export default PatientSurveyMenuScreen;