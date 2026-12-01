import React, {ReactNode, RefObject} from "react";
import resource from "../../../RcsbServerConfig/web.resources.json";
import {GroupProvenanceId, StructureDeterminationMethodology} from "@rcsb/rcsb-api-tools/lib/RcsbDw/Types/DwEnums";
import {SearchQuery} from "@rcsb/rcsb-api-tools/lib/RcsbSearch/Types/SearchQueryInterface";
import {TagDelimiter} from "@rcsb/rcsb-api-tools/lib/RcsbUtils/TagDelimiter";
import BxCube from "./icons/bxs-cube.svg";

interface GroupMemberItemInterface {
    item: ItemFeaturesInterface;
    groupId: string;
    groupProvenanceId: GroupProvenanceId;
    searchQuery?: SearchQuery;
    minHeight: number;
    setMinHeight: (h:number)=>void;
}

export interface ItemFeaturesInterface {
    entryId: string;
    asymId?: string;
    entityId?: string;
    taxNames: Array<string>;
    name: string;
    experimentalMethod: string;
    resolution?: number;
    sequenceLength?:number;
    molecularWeight?:number;
    structureDeterminationMethodology: StructureDeterminationMethodology;
}

const NA: string = "N/A";
export class GroupMemberItem extends React.Component<GroupMemberItemInterface,{}>{

    private static readonly SEQUENCE_ALIGNMENT_3D_LINK: string = "Sequence Alignments";
    private static readonly ICON_PROPS = {
        width: 15,
        height: 15,
        viewBox: "0 0 24 24"
    }
    private readonly imgNode: RefObject<any>  = React.createRef();

    render() {
        return (
            <div>
                <div ref={this.imgNode} style={{position: "relative", minHeight: this.props.minHeight}}>
                    {imageIcon(this.props.item)}
                    <img src={memberImgUrl(this.props.item, this.props.groupProvenanceId)}  alt={"image"} style={{width:"100%"}} onLoad={this.minHeight.bind(this)} />
                </div>
                <div className={"bg-light border-top p-md-4"}>
                    {
                        hasGroup3D(this.props.groupProvenanceId) ?
                            <div><BxCube {...GroupMemberItem.ICON_PROPS} /> <strong>Explore in 3D</strong>: <a href={alignment1d3dUrl(this.props.groupId, this.props.searchQuery)}>
                                {GroupMemberItem.SEQUENCE_ALIGNMENT_3D_LINK}
                            </a></div> : null
                    }
                    <div>
                        <strong>{memberSummaryUrlText(this.props.item, this.props.groupProvenanceId)}</strong>
                        <span> - </span>
                        <a href={memberSummaryUrl(this.props.item, this.props.groupProvenanceId)}>Summary</a>
                        <span> | </span>
                        <a href={member3DViewUrl(this.props.item, this.props.groupProvenanceId)}>Structure</a>
                    </div>
                    <div style={{textOverflow:"ellipsis",whiteSpace:"nowrap",overflow:"hidden"}} title={this.props.item.name}><strong>Name: </strong>{this.props.item.name}</div>
                    <div style={{textOverflow:"ellipsis",whiteSpace:"nowrap",overflow:"hidden"}}><strong>Organism: </strong>{this.props.item.taxNames.join(", ")}</div>
                    <div style={{textOverflow:"ellipsis",whiteSpace:"nowrap",overflow:"hidden"}} title={this.props.item.experimentalMethod}><strong>Experimental Method: </strong>{this.props.item.experimentalMethod ?? NA}</div>
                    {
                        (<div style={{textOverflow:"ellipsis",whiteSpace:"nowrap",overflow:"hidden"}}>
                            <strong>Resolution: </strong>{this.props.item.resolution ?  `${formatRes(this.props.item.resolution)} Å` : NA}
                        </div>)
                    }
                    {
                        this.props.item.molecularWeight ? (<div style={{textOverflow:"ellipsis",whiteSpace:"nowrap",overflow:"hidden"}}><strong>Molecular Weight: </strong>{`${this.props.item.molecularWeight} kDa`}</div>) : null
                    }
                </div>
            </div>
        );
    }

    minHeight() {
        if(this.props.minHeight !== this.imgNode.current.offsetHeight)
            this.props.setMinHeight(this.imgNode.current.offsetHeight);
    }

}

function formatRes(x: number): number {
    return Math.round(x*10) / 10;
}

/**
 * CDN sub-directory (relative to resource.rcsb_cdn.url) holding the images of an entry:
 * 'csm/af/' for AlphaFold CSMs (AF_...), 'csm/ma/' for ModelArchive CSMs (MA_...), 'pdb/' otherwise.
 * Keep in sync with getStructureImageDir in rcsb-sierra src/utils.js
 */
function structureImageDir(entryId: string): string {
    const idUc = entryId.toUpperCase();
    if(idUc.startsWith("AF_")) return "csm/af/";
    if(idUc.startsWith("MA_")) return "csm/ma/";
    return "pdb/";
}

/**
 * Id used in structure image file names on the CDN (lower-cased). PDB images are stored under
 * extended PDB ids, so legacy 4-character PDB ids are converted (e.g. 4HHB -> pdb_00004hhb).
 * Already-extended ids and CSM ids are returned unchanged.
 * Keep in sync with getStructureImageId in rcsb-sierra src/utils.js
 */
function structureImageId(entryId: string): string {
    const idLc = entryId.toLowerCase();
    if(/^[1-9][a-z0-9]{3}$/.test(idLc)) return "pdb_0000" + idLc;
    return idLc;
}

function memberImgUrl(ei: ItemFeaturesInterface, groupProvenanceId: GroupProvenanceId): string{
    const prefix = resource.rcsb_cdn.url + structureImageDir(ei.entryId) + structureImageId(ei.entryId);
    if(groupProvenanceId === GroupProvenanceId.ProvenanceMatchingDepositGroupId)
        return prefix + "_model-1.jpeg";
    return prefix + "_chain-" + ei.asymId + ".jpeg";
}

function alignment1d3dUrl(groupId: string, searchQuery?: SearchQuery){
    return resource["1d3d-alignment"].url+groupId + (searchQuery ? resource["1d3d-alignment"].url_suffix + JSON.stringify(searchQuery) : "");
}

function memberSummaryUrl(ei: ItemFeaturesInterface, groupProvenanceId: GroupProvenanceId): string{
    if(groupProvenanceId === GroupProvenanceId.ProvenanceMatchingDepositGroupId)
        return resource.rcsb_entry.url + ei.entryId.toLowerCase();
    return resource.rcsb_entry.url + ei.entryId.toLowerCase() + "#entity-" + ei.entityId;
}

function member3DViewUrl(ei: ItemFeaturesInterface, groupProvenanceId: GroupProvenanceId): string{
    return resource.rcsb_3d_view.url + ei.entryId.toLowerCase();
}

function memberSummaryUrlText(ei: ItemFeaturesInterface, groupProvenanceId: GroupProvenanceId): string{
    if(groupProvenanceId === GroupProvenanceId.ProvenanceMatchingDepositGroupId)
        return ei.entryId;
    return ei.entryId+TagDelimiter.entity+ei.entityId;
}

function hasGroup3D(groupProvenanceId: GroupProvenanceId){
    return groupProvenanceId !== GroupProvenanceId.ProvenanceMatchingDepositGroupId;

}

function imageIcon(ei: ItemFeaturesInterface): ReactNode {
    const isExperimental = ei.structureDeterminationMethodology === StructureDeterminationMethodology.Experimental || ei.structureDeterminationMethodology === StructureDeterminationMethodology.Integrative;
    const isIntegrative = ei.structureDeterminationMethodology === StructureDeterminationMethodology.Integrative;
    return (
        <div style={{
            position: "absolute",
            top: "0.2em",
            right: "0.2em"
        }}>
            <div style={{
                width: 28,
                height: 28,
                fontSize: 18,
                position: "relative",
                display: "inline-block",
                color: "#FFF",
                borderRadius: 4,
                backgroundColor: isExperimental ? "#325880" : "#05d0e7"
            }}>
                <span style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)"
                }} className={`fa ${isExperimental ? (isIntegrative ? "fa-puzzle-piece" : "fa-flask") : "fa-desktop"}`}/>
            </div>
        </div>
    );
}