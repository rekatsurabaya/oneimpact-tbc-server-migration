import React from "react";
import { useTranslation } from 'react-i18next';
import { withTranslation } from "react-i18next";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import { useHistory } from "react-router-dom";
import Collapse from '@material-ui/core/Collapse';
import ExpandLess from '@material-ui/icons/ExpandLess';
import ExpandMore from '@material-ui/icons/ExpandMore';
import FormControl from "@material-ui/core/FormControl";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import { connect } from "react-redux";
import { settemplateID } from "../../redux/actions/appActions";
import { getLsData, setLsData } from "../../service/lsencryption";

const ColorThemeSwitcher = (props) => {
  var tempid = props.templateID;
  let history = useHistory();
  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const [collapseflag, setcollapseflag] = React.useState(false);
  const [value, setValue] = React.useState(getLsData('colorTheme') != null ? getLsData('colorTheme') : 1);
  const [listforlanguage, setlistforlanguage] = React.useState([{ id: 1, name: "Light" }, { id: 2, name: "Dark" }])
  const [t] = useTranslation();


  const handleChange = (e) => {
    console.log(e.target.value)
    var val = parseInt(e.target.value)
    setValue(parseInt(e.target.value));
    setLsData("colorTheme", val);
    document.getElementsByTagName("body")[0].setAttribute("data-colorTheme", val == 1 ? 'light' : 'dark');
  }


  const handleSubmenuClick = () => {
    setcollapseflag(!collapseflag);
  }

  return (
    <>
      {
        props.showcontent && (
          <>
            <ListItem button onClick={() => handleSubmenuClick()}>
              <ListItemIcon>
                <i className="demo-icon icon-theme"></i>
              </ListItemIcon>
              <ListItemText primary={t('Switch theme')} />
              {collapseflag ? <ExpandLess /> : <ExpandMore />}
            </ListItem>
            <Collapse in={collapseflag} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItem button>
                  <FormControl component="fieldset" key="1">
                    <RadioGroup name="temaple" value={value}>
                      {listforlanguage && listforlanguage.length > 0 && listforlanguage.map((name) => (
                        <FormControlLabel
                          className="animate__animated animate__zoomIn animate__faster"
                          key={name.id}
                          value={name.id}
                          control={<Radio />}
                          label={t(name.name)}
                          onChange={handleChange}
                        />
                      ))}
                    </RadioGroup>
                  </FormControl>
                </ListItem>
              </List>
            </Collapse>
          </>
        )
      }
    </>
  );
};



const mapStateToProps = state => {
  let { storeState } = state;
  console.log(state)
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
}

export default connect(mapStateToProps, { settemplateID })(withTranslation()(ColorThemeSwitcher))
